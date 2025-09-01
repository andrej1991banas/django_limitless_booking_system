from django.db.models.signals import m2m_changed
from django.dispatch import receiver
from training_ses.models import TrainingDB
from member.models import Member
from datetime import datetime, timedelta
import random





# @receiver(m2m_changed, sender=TrainingDB.attendees.through)
def update_training_count(sender, instance, action, reverse, pk_set, **kwargs):
    """
    Updates the training_count in the Member model whenever attendees are 
    added to or removed from a TrainingDB instance.
    """
    if action == "post_add":
        # For all newly added attendees
        for user_id in pk_set:
            member = Member.objects.filter(user_id=user_id).first()
            if member:
                member.training_count += 1
                member.save()

    elif action == "post_remove":
        # For all removed attendees
        for user_id in pk_set:
            member = Member.objects.filter(user_id=user_id).first()
            if member and member.training_count > 0:
                member.training_count -= 1
                member.save()




def get_attendee_data():
    training = TrainingDB.objects.get(id=1)
    attendee_data = {
        attendee.id: attendee.member.training_count  # Grab `training_count` via the `CustomUser.member`
        for attendee in training.attendees.all()
    }
    return attendee_data



def get_course_attendee_names(self):
    """Returns a list of attendee names."""
    return [attendee.full_name for attendee in self.attendees.all()]



def calculate_end_time(start_time_str, duration_minutes=60):
    """
    Calculates the end time based on the start time and duration.

    :param start_time_str: Start time as string in "HH:MM" format (e.g., "06:00").
    :param duration_minutes: Duration of the session in minutes (default is 60).
    :return: End time as a time object.
    """
    start_time = datetime.strptime(start_time_str, "%H:%M")
    end_time = start_time + timedelta(minutes=duration_minutes)
    return end_time.time()



def validate_full_name(value):
    # Ensure name is properly formatted with capital letters
    return value.title()



def generate_random_otp(length=7):
    otp = ''.join([str(random.randint(0,9)) for _ in range(length) ])
    return otp