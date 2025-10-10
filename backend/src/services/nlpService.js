const chrono = require('chrono-node');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');

/**
 * Advanced Natural Language Processing service for parsing task input
 */
class NLPService {
  constructor() {
    this.timeKeywords = {
      'morning': { time: '09:00', duration: 60 },
      'early morning': { time: '07:00', duration: 60 },
      'late morning': { time: '11:00', duration: 60 },
      'afternoon': { time: '14:00', duration: 120 },
      'late afternoon': { time: '16:00', duration: 120 },
      'evening': { time: '18:00', duration: 120 },
      'late evening': { time: '20:00', duration: 120 },
      'night': { time: '21:00', duration: 120 },
      'today': { offset: 0 },
      'tomorrow': { offset: 1 },
      'yesterday': { offset: -1 },
      'this week': { offset: 'week' },
      'next week': { offset: 'next_week' },
      'this weekend': { offset: 'weekend' },
      'next weekend': { offset: 'next_weekend' }
    };

    this.priorityKeywords = {
      'urgent': 'high',
      'important': 'high',
      'asap': 'high',
      'critical': 'high',
      'emergency': 'high',
      'low': 'low',
      'whenever': 'low',
      'optional': 'low',
      'someday': 'low'
    };

    this.activityDurations = {
      'workout': 60,
      'gym': 90,
      'exercise': 45,
      'run': 30,
      'jog': 30,
      'walk': 30,
      'meeting': 60,
      'call': 30,
      'lunch': 60,
      'dinner': 90,
      'shopping': 120,
      'grocery': 60,
      'doctor': 30,
      'dentist': 60,
      'appointment': 30,
      'study': 120,
      'work': 240,
      'project': 180,
      'presentation': 60,
      'review': 45,
      'email': 30,
      'clean': 60,
      'cook': 45,
      'drive': 30
    };

    this.durationPatterns = [
      { pattern: /(\d+)\s*(?:hour|hr|h)s?\s*(?:and\s*)?(\d+)?\s*(?:minute|min|m)s?/i, parse: (match) => {
        const hours = parseInt(match[1]) || 0;
        const minutes = parseInt(match[2]) || 0;
        return hours * 60 + minutes;
      }},
      { pattern: /(\d+)\s*(?:hour|hr|h)s?/i, parse: (match) => parseInt(match[1]) * 60 },
      { pattern: /(\d+)\s*(?:minute|min|m)s?/i, parse: (match) => parseInt(match[1]) },
      { pattern: /(\d+)\s*hrs?/i, parse: (match) => parseInt(match[1]) * 60 },
      { pattern: /half\s*an?\s*hour/i, parse: () => 30 },
      { pattern: /quarter\s*hour/i, parse: () => 15 }
    ];
  }

  /**
   * Parse natural language task input with advanced intelligence
   * @param {string} input - Natural language input
   * @returns {Object} Parsed task data
   */
  parseTaskInput(input) {
    try {
      const normalizedInput = input.trim().toLowerCase();
      
      // Extract time information with better intelligence
      const timeExpression = this.extractTimeExpression(normalizedInput);
      
      // Extract duration with smart defaults
      const duration = this.extractDuration(normalizedInput);
      
      // Extract priority
      const priority = this.extractPriority(normalizedInput);
      
      // Clean title (remove time expressions)
      const title = this.extractTitle(normalizedInput);
      
      // Extract keywords
      const keywords = this.extractKeywords(normalizedInput);
      
      // Smart duration inference from activity type
      const smartDuration = this.inferDurationFromActivity(title, duration);
      
      return {
        title,
        timeExpression,
        duration: smartDuration,
        priority,
        keywords,
        originalInput: input,
        confidence: this.calculateConfidence(timeExpression, smartDuration, title)
      };
    } catch (error) {
      console.error('Error parsing task input:', error);
      return {
        title: input,
        timeExpression: null,
        duration: 30,
        priority: 'medium',
        keywords: [],
        originalInput: input,
        confidence: 0.3
      };
    }
  }

  /**
   * Infer duration from activity type if not specified
   */
  inferDurationFromActivity(title, explicitDuration) {
    if (explicitDuration !== null && explicitDuration > 0) {
      return explicitDuration;
    }

    const titleLower = title.toLowerCase();
    
    // Check for activity keywords
    for (const [activity, duration] of Object.entries(this.activityDurations)) {
      if (titleLower.includes(activity)) {
        return duration;
      }
    }

    // Default duration based on task complexity
    if (titleLower.includes('meeting') || titleLower.includes('call')) {
      return 30;
    }
    
    return 60; // Default 1 hour
  }

  /**
   * Extract time expression from input with advanced intelligence
   */
  extractTimeExpression(input) {
    // Try chrono-node first for complex date parsing
    const chronoResult = chrono.parse(input);
    if (chronoResult && chronoResult.length > 0) {
      const parsed = chronoResult[0];
      return {
        type: 'absolute',
        value: input.substring(parsed.index, parsed.index + parsed.text.length),
        parsedDate: parsed.start.date(),
        confidence: 0.9
      };
    }

    // Enhanced keyword matching with better logic
    for (const [keyword, config] of Object.entries(this.timeKeywords)) {
      if (input.includes(keyword)) {
        let date = new Date();
        
        if (config.offset !== undefined) {
          // Handle day offsets
          if (config.offset === 'week') {
            // Find next available day this week
            const dayOfWeek = date.getDay();
            const daysUntilFriday = 5 - dayOfWeek;
            date.setDate(date.getDate() + (daysUntilFriday > 0 ? daysUntilFriday : 7 + daysUntilFriday));
          } else if (config.offset === 'next_week') {
            date.setDate(date.getDate() + 7);
          } else if (config.offset === 'weekend') {
            // Find this weekend (Saturday)
            const dayOfWeek = date.getDay();
            const daysUntilSaturday = 6 - dayOfWeek;
            date.setDate(date.getDate() + daysUntilSaturday);
          } else if (config.offset === 'next_weekend') {
            // Find next weekend
            const dayOfWeek = date.getDay();
            const daysUntilNextSaturday = (6 - dayOfWeek) + 7;
            date.setDate(date.getDate() + daysUntilNextSaturday);
          } else if (typeof config.offset === 'number') {
            date.setDate(date.getDate() + config.offset);
          }
        }
        
        if (config.time) {
          // Set specific time
          const [hour, minute] = config.time.split(':').map(Number);
          date.setHours(hour, minute, 0, 0);
        }
        
        return {
          type: 'relative',
          value: keyword,
          parsedDate: date,
          confidence: 0.8
        };
      }
    }

    // Enhanced time pattern matching
    const timePatterns = [
      /(\d{1,2}):(\d{2})\s*(am|pm)/i,
      /(\d{1,2})\s*(am|pm)/i,
      /at\s*(\d{1,2}):(\d{2})\s*(am|pm)/i,
      /at\s*(\d{1,2})\s*(am|pm)/i,
      /(\d{1,2}):(\d{2})\s*(am|pm)?/i,
      /(\d{1,2})\s*(am|pm)?/i
    ];

    for (const pattern of timePatterns) {
      const timeMatch = input.match(pattern);
      if (timeMatch) {
        let hour = parseInt(timeMatch[1]);
        const minute = parseInt(timeMatch[2]) || 0;
        const ampm = timeMatch[3]?.toLowerCase();
        
        // Handle AM/PM conversion
        if (ampm === 'pm' && hour !== 12) {
          hour += 12;
        } else if (ampm === 'am' && hour === 12) {
          hour = 0;
        }
        
        // If no AM/PM specified, assume based on hour
        if (!ampm) {
          if (hour >= 1 && hour <= 11) {
            // Assume AM for morning hours
            hour = hour;
          } else if (hour === 12) {
            // 12 without AM/PM could be noon or midnight, default to noon
            hour = 12;
          } else {
            // Assume PM for afternoon/evening hours
            hour = hour;
          }
        }
        
        const date = new Date();
        date.setHours(hour, minute, 0, 0);
        
        return {
          type: 'absolute',
          value: timeMatch[0],
          parsedDate: date,
          confidence: 0.9
        };
      }
    }

    return null;
  }

  /**
   * Extract duration from input
   */
  extractDuration(input) {
    for (const { pattern, parse } of this.durationPatterns) {
      const match = input.match(pattern);
      if (match) {
        return parse(match);
      }
    }
    
    // Return null if no explicit duration found
    return null;
  }

  /**
   * Extract priority from input
   */
  extractPriority(input) {
    const lowerInput = input.toLowerCase();
    
    for (const [keyword, priority] of Object.entries(this.priorityKeywords)) {
      if (lowerInput.includes(keyword)) {
        return priority;
      }
    }
    
    return 'medium';
  }

  /**
   * Extract clean title from input
   */
  extractTitle(input) {
    let title = input;
    
    // Remove time expressions
    const chronoResult = chrono.parse(input);
    if (chronoResult && chronoResult.length > 0) {
      const parsed = chronoResult[0];
      title = title.substring(0, parsed.index) + title.substring(parsed.index + parsed.text.length);
    }
    
    // Remove duration expressions
    for (const { pattern } of this.durationPatterns) {
      title = title.replace(pattern, '').trim();
    }
    
    // Remove priority keywords
    for (const keyword of Object.keys(this.priorityKeywords)) {
      title = title.replace(new RegExp(keyword, 'gi'), '').trim();
    }
    
    // Remove time keywords
    for (const keyword of Object.keys(this.timeKeywords)) {
      title = title.replace(new RegExp(keyword, 'gi'), '').trim();
    }
    
    // Remove common prepositions
    title = title.replace(/\b(at|on|in|for|to|from|by)\b/gi, '').trim();
    
    // Clean up extra spaces
    title = title.replace(/\s+/g, ' ').trim();
    
    return title || 'Untitled Task';
  }

  /**
   * Extract keywords from input
   */
  extractKeywords(input) {
    const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'at', 'is', 'are', 'was', 'were'];
    
    return input.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 2 && !commonWords.includes(word))
      .filter((word, index, array) => array.indexOf(word) === index); // Remove duplicates
  }

  /**
   * Calculate confidence score for parsing
   */
  calculateConfidence(timeExpression, duration, title) {
    let confidence = 0.5; // Base confidence
    
    if (timeExpression) confidence += 0.3;
    if (duration && duration > 0) confidence += 0.1;
    if (title && title.length > 3) confidence += 0.1;
    
    return Math.min(confidence, 1.0);
  }

  /**
   * Generate task ID
   */
  generateTaskId() {
    return uuidv4();
  }
}

module.exports = new NLPService();

