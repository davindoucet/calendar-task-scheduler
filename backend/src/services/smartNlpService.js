const chrono = require('chrono-node');
const { v4: uuidv4 } = require('uuid');

/**
 * Smart Natural Language Processing service that actually works
 */
class SmartNLPService {
  constructor() {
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
  }

  /**
   * Parse natural language task input with working intelligence
   */
  parseTaskInput(input) {
    try {
      console.log('Parsing input:', input);
      
      const normalizedInput = input.trim().toLowerCase();
      
      // Extract time information using chrono-node
      const timeExpression = this.extractTime(normalizedInput);
      console.log('Extracted time:', timeExpression);
      
      // Extract duration
      const duration = this.extractDuration(normalizedInput);
      console.log('Extracted duration:', duration);
      
      // Extract priority
      const priority = this.extractPriority(normalizedInput);
      
      // Clean title
      const title = this.extractTitle(normalizedInput);
      
      // Smart duration inference
      const smartDuration = this.inferDurationFromActivity(title, duration);
      
      return {
        title,
        timeExpression,
        duration: smartDuration,
        priority,
        keywords: this.extractKeywords(normalizedInput),
        originalInput: input,
        confidence: this.calculateConfidence(timeExpression, smartDuration, title)
      };
    } catch (error) {
      console.error('Error parsing task input:', error);
      return {
        title: input,
        timeExpression: null,
        duration: 60,
        priority: 'medium',
        keywords: [],
        originalInput: input,
        confidence: 0.3
      };
    }
  }

  /**
   * Extract time using chrono-node with fallback patterns
   */
  extractTime(input) {
    // Try simple patterns first (more reliable)
    const simplePatterns = [
      { pattern: /(\d{1,2}):(\d{2})\s*(am|pm)/i, parse: this.parseTimeMatch },
      { pattern: /(\d{1,2})\s*(am|pm)/i, parse: this.parseTimeMatch },
      { pattern: /at\s*(\d{1,2}):(\d{2})\s*(am|pm)/i, parse: this.parseTimeMatch },
      { pattern: /at\s*(\d{1,2})\s*(am|pm)/i, parse: this.parseTimeMatch }
    ];

    for (const { pattern, parse } of simplePatterns) {
      const match = input.match(pattern);
      if (match) {
        const result = parse.call(this, match, input);
        if (result) return result;
      }
    }

    // Try chrono-node as fallback
    const chronoResult = chrono.parse(input);
    if (chronoResult && chronoResult.length > 0) {
      const parsed = chronoResult[0];
      // Check if chrono parsed the time correctly
      const parsedHour = parsed.start.date().getHours();
      if (parsedHour >= 8 && parsedHour <= 22) { // Reasonable hour range
        return {
          type: 'absolute',
          value: parsed.text,
          parsedDate: parsed.start.date(),
          confidence: 0.9
        };
      }
    }

    // Fallback: simple time patterns
    const timePatterns = [
      { pattern: /(\d{1,2}):(\d{2})\s*(am|pm)/i, parse: this.parseTimeMatch },
      { pattern: /(\d{1,2})\s*(am|pm)/i, parse: this.parseTimeMatch },
      { pattern: /at\s*(\d{1,2}):(\d{2})\s*(am|pm)/i, parse: this.parseTimeMatch },
      { pattern: /at\s*(\d{1,2})\s*(am|pm)/i, parse: this.parseTimeMatch },
      { pattern: /(\d{1,2}):(\d{2})/i, parse: this.parseTimeMatch },
      { pattern: /(\d{1,2})/i, parse: this.parseTimeMatch }
    ];

    for (const { pattern, parse } of timePatterns) {
      const match = input.match(pattern);
      if (match) {
        const result = parse.call(this, match, input);
        if (result) return result;
      }
    }

    // Check for time keywords
    const timeKeywords = {
      'morning': { hour: 9, minute: 0 },
      'afternoon': { hour: 14, minute: 0 },
      'evening': { hour: 18, minute: 0 },
      'night': { hour: 21, minute: 0 }
    };

    for (const [keyword, time] of Object.entries(timeKeywords)) {
      if (input.includes(keyword)) {
        const date = new Date();
        date.setHours(time.hour, time.minute, 0, 0);
        return {
          type: 'relative',
          value: keyword,
          parsedDate: date,
          confidence: 0.7
        };
      }
    }

    return null;
  }

  /**
   * Parse time match with proper AM/PM handling
   */
  parseTimeMatch(match, input) {
    let hour = parseInt(match[1]);
    const minute = parseInt(match[2]) || 0;
    const ampm = match[3]?.toLowerCase() || match[2]?.toLowerCase();

    console.log(`Parsing time: hour=${hour}, minute=${minute}, ampm=${ampm}`);

    // Handle AM/PM
    if (ampm === 'pm' && hour !== 12) {
      hour += 12;
    } else if (ampm === 'am' && hour === 12) {
      hour = 0;
    }

    // Handle day context
    let date = new Date();
    
    // Check if it's "today" or "tomorrow"
    if (input.includes('tomorrow')) {
      date.setDate(date.getDate() + 1);
    }

    date.setHours(hour, minute, 0, 0);

    console.log(`Final parsed time: ${date.toISOString()}`);

    return {
      type: 'absolute',
      value: match[0],
      parsedDate: date,
      confidence: 0.9
    };
  }

  /**
   * Extract duration from input
   */
  extractDuration(input) {
    const durationPatterns = [
      { pattern: /(\d+)\s*(?:hour|hr|h)s?\s*(?:and\s*)?(\d+)?\s*(?:minute|min|m)s?/i, parse: (match) => {
        const hours = parseInt(match[1]) || 0;
        const minutes = parseInt(match[2]) || 0;
        return hours * 60 + minutes;
      }},
      { pattern: /(\d+)\s*(?:hour|hr|h)s?/i, parse: (match) => parseInt(match[1]) * 60 },
      { pattern: /(\d+)\s*(?:minute|min|m)s?/i, parse: (match) => parseInt(match[1]) },
      { pattern: /half\s*an?\s*hour/i, parse: () => 30 }
    ];

    for (const { pattern, parse } of durationPatterns) {
      const match = input.match(pattern);
      if (match) {
        return parse(match);
      }
    }

    return 0; // No explicit duration found
  }

  /**
   * Infer duration from activity type
   */
  inferDurationFromActivity(title, explicitDuration) {
    if (explicitDuration && explicitDuration > 0) {
      return explicitDuration;
    }

    const titleLower = title.toLowerCase();
    
    for (const [activity, duration] of Object.entries(this.activityDurations)) {
      if (titleLower.includes(activity)) {
        return duration;
      }
    }

    return 60; // Default 1 hour
  }

  /**
   * Extract priority from input
   */
  extractPriority(input) {
    const priorityKeywords = {
      'urgent': 'high',
      'important': 'high',
      'asap': 'high',
      'critical': 'high',
      'low': 'low',
      'whenever': 'low',
      'optional': 'low'
    };

    for (const [keyword, priority] of Object.entries(priorityKeywords)) {
      if (input.includes(keyword)) {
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
      title = title.replace(parsed.text, '').trim();
    }

    // Remove common time words
    const timeWords = ['at', 'on', 'in', 'today', 'tomorrow', 'morning', 'afternoon', 'evening', 'night'];
    for (const word of timeWords) {
      title = title.replace(new RegExp(`\\b${word}\\b`, 'gi'), '').trim();
    }

    // Remove time patterns
    title = title.replace(/\d{1,2}:\d{2}\s*(am|pm)?/gi, '').trim();
    title = title.replace(/\d{1,2}\s*(am|pm)/gi, '').trim();
    title = title.replace(/\d{1,2}/g, '').trim();

    // Remove extra spaces and common words
    title = title.replace(/\s+/g, ' ').trim();
    title = title.replace(/\b(the|a|an|and|or|but)\b/gi, '').trim();

    return title || 'Task';
  }

  /**
   * Extract keywords from input
   */
  extractKeywords(input) {
    const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    
    return input.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 2 && !commonWords.includes(word))
      .filter((word, index, array) => array.indexOf(word) === index);
  }

  /**
   * Calculate confidence score
   */
  calculateConfidence(timeExpression, duration, title) {
    let confidence = 0.5;
    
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

module.exports = new SmartNLPService();
