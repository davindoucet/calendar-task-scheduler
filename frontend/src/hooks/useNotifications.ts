import { useEffect, useCallback } from 'react';
import { Task } from '../services/api';
import toast from 'react-hot-toast';

export const useNotifications = (tasks: Task[]) => {
  const checkUpcomingTasks = useCallback((tasks: Task[]) => {
    const now = new Date();
    const in15Minutes = new Date(now.getTime() + 15 * 60000);
    const in5Minutes = new Date(now.getTime() + 5 * 60000);

    tasks.forEach(task => {
      if (task.status !== 'scheduled') return;

      const taskStart = new Date(task.startTime);
      
      // 15 minute warning
      if (taskStart > now && taskStart <= in15Minutes) {
        const minutesUntil = Math.round((taskStart.getTime() - now.getTime()) / 60000);
        
        if (minutesUntil === 15) {
          showNotification(
            '⏰ Upcoming Task',
            `"${task.title}" starts in 15 minutes`,
            task
          );
          toast(`⏰ "${task.title}" starts in 15 minutes`, {
            icon: '⏰',
            duration: 5000,
          });
        }
      }

      // 5 minute warning
      if (taskStart > now && taskStart <= in5Minutes) {
        const minutesUntil = Math.round((taskStart.getTime() - now.getTime()) / 60000);
        
        if (minutesUntil === 5) {
          showNotification(
            '🚨 Task Starting Soon!',
            `"${task.title}" starts in 5 minutes`,
            task
          );
          toast(`🚨 "${task.title}" starts in 5 minutes!`, {
            icon: '🚨',
            duration: 5000,
          });
        }
      }

      // Task is starting now
      if (taskStart <= now && taskStart > new Date(now.getTime() - 60000)) {
        showNotification(
          '▶️ Task Starting Now!',
          `Time to start: "${task.title}"`,
          task
        );
        toast(`▶️ Time to start: "${task.title}"`, {
          icon: '▶️',
          duration: 5000,
        });
      }
    });
  }, []);

  const showNotification = (title: string, body: string, task: Task) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification(title, {
        body,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: task.id, // Prevent duplicate notifications
        requireInteraction: false,
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      // Auto-close after 10 seconds
      setTimeout(() => notification.close(), 10000);
    }
  };

  useEffect(() => {
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Check for upcoming tasks every minute
    const interval = setInterval(() => {
      checkUpcomingTasks(tasks);
    }, 60000); // Check every minute

    // Check immediately on mount
    checkUpcomingTasks(tasks);

    return () => clearInterval(interval);
  }, [tasks, checkUpcomingTasks]);

  const showNotification = (title: string, body: string, task: Task) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification(title, {
        body,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: task.id, // Prevent duplicate notifications
        requireInteraction: false,
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      // Auto-close after 10 seconds
      setTimeout(() => notification.close(), 10000);
    }
  };
};

export default useNotifications;
