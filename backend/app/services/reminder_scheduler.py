from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from datetime import datetime, timedelta
import re
from typing import Dict

scheduler = AsyncIOScheduler()

class ReminderScheduler:
    @staticmethod
    def parse_frequency(frequency: str) -> Dict:
        """Parse frequency string and return schedule config"""
        frequency_lower = frequency.lower()
        
        if "once daily" in frequency_lower or "once a day" in frequency_lower:
            return {"times_per_day": 1, "hours": [9]}  # 9 AM default
        elif "twice daily" in frequency_lower or "twice a day" in frequency_lower:
            return {"times_per_day": 2, "hours": [9, 21]}  # 9 AM and 9 PM
        elif "thrice daily" in frequency_lower or "three times" in frequency_lower:
            return {"times_per_day": 3, "hours": [9, 14, 21]}  # 9 AM, 2 PM, 9 PM
        elif "before meals" in frequency_lower:
            return {"times_per_day": 3, "hours": [8, 13, 19]}  # Before breakfast, lunch, dinner
        elif "after meals" in frequency_lower:
            return {"times_per_day": 3, "hours": [10, 15, 21]}  # After breakfast, lunch, dinner
        elif "every" in frequency_lower:
            # Extract hours
            match = re.search(r'every\s+(\d+)\s+hours?', frequency_lower)
            if match:
                interval = int(match.group(1))
                return {"times_per_day": 24 // interval, "interval_hours": interval}
        
        # Default: once daily
        return {"times_per_day": 1, "hours": [9]}
    
    @staticmethod
    def parse_duration(duration: str) -> int:
        """Parse duration string and return days"""
        duration_lower = duration.lower()
        
        if "day" in duration_lower:
            match = re.search(r'(\d+)\s*days?', duration_lower)
            if match:
                return int(match.group(1))
        elif "week" in duration_lower:
            match = re.search(r'(\d+)\s*weeks?', duration_lower)
            if match:
                return int(match.group(1)) * 7
        elif "month" in duration_lower:
            match = re.search(r'(\d+)\s*months?', duration_lower)
            if match:
                return int(match.group(1)) * 30
        
        return 7  # Default: 7 days
    
    @staticmethod
    async def schedule_reminder(reminder: Dict):
        """Schedule medicine reminder"""
        frequency_config = ReminderScheduler.parse_frequency(reminder["frequency"])
        duration_days = ReminderScheduler.parse_duration(reminder["duration"])
        
        scheduled_time = reminder.get("scheduledTime")
        if not scheduled_time:
            # Use current time or default to today 9 AM
            scheduled_time = datetime.utcnow().replace(hour=9, minute=0, second=0, microsecond=0)
        
        # Create reminders for each day
        for day in range(duration_days):
            current_date = scheduled_time + timedelta(days=day)
            
            if "hours" in frequency_config:
                for hour in frequency_config["hours"]:
                    reminder_time = current_date.replace(hour=hour, minute=0)
                    if reminder_time >= datetime.utcnow():
                        # Schedule notification
                        scheduler.add_job(
                            ReminderScheduler.send_reminder_notification,
                            'date',
                            run_date=reminder_time,
                            args=[reminder["id"]],
                            id=f"reminder_{reminder['id']}_{day}_{hour}"
                        )
            elif "interval_hours" in frequency_config:
                for i in range(frequency_config["times_per_day"]):
                    reminder_time = current_date.replace(hour=9, minute=0) + timedelta(hours=i * frequency_config["interval_hours"])
                    if reminder_time >= datetime.utcnow():
                        scheduler.add_job(
                            ReminderScheduler.send_reminder_notification,
                            'date',
                            run_date=reminder_time,
                            args=[reminder["id"]],
                            id=f"reminder_{reminder['id']}_{day}_{i}"
                        )
    
    @staticmethod
    async def send_reminder_notification(reminder_id: str):
        """Send reminder notification"""
        # This would integrate with push notification service
        # For now, we'll just log it
        print(f"Reminder notification for reminder_id: {reminder_id}")
        # TODO: Send push notification via FCM/APNS
        # TODO: Update reminder status in database

# Start scheduler
scheduler.start()
