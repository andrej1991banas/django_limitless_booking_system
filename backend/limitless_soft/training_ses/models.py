from django.db import models
from datetime import time
from django.utils.timezone import now
import uuid
from shortuuid.django_fields import ShortUUIDField
from django.utils import timezone
from datetime import datetime, timedelta



EXERCISE_CATEGORY_CHOICES = (
        ("NEZNAMY", "NEZNAMY"),
        ("SILOVY", "SILOVY"),
        ("KONDICNY", "KONDICNY"),
        ("VYTRVALOSTNY", "VYTRVALOSTNY"),
        ("IZOMETRICKY", "IZOMETRICKY"),
    )


DAYS_OF_WEEK = (
    ("Pondelok", "Pondelok"),
    ("Utorok", "Utorok"),
    ("Streda", "Streda"),
    ("Štvrtok", "Štvrtok"),
    ("Piatok", "Piatok"),
    ("Sobota", "Sobota"),
    ("Nedeľa", "Nedeľa"),
)



TRAIN_TIME = [
    ("06:00", "06:00"),
    ("06:30", "06:30"),
    ("07:00", "07:00"),
    ("07:30", "07:30"),
    ("08:00", "08:00"),
    ("08:30", "08:30"),
    ("09:00", "09:00"),
    ("09:30", "09:30"),
    ("10:00", "10:00"),
    ("10:30", "10:30"),
    ("11:00", "11:00"),
    ("11:30", "11:30"),
    ("12:00", "12:00"),
    ("12:30", "12:30"),
    ("13:00", "13:00"),
    ("13:30", "13:30"),
    ("14:00", "14:00"),
    ("14:30", "14:30"),
    ("15:00", "15:00"),
    ("15:30", "15:30"),
    ("16:00", "16:00"),
    ("16:30", "16:30"),
    ("17:00", "17:00"),
    ("17:30", "17:30"),
    ("18:00", "18:00"),
    ("18:30", "18:30"),
    ("19:00", "19:00"),
    ("19:30", "19:30"),
    ("20:00", "20:00"),
    ("20:30", "20:30"),
    ("21:00", "21:00"),
]


class TrainingSession(models.Model):
    start_time = models.CharField(max_length=8, choices=TRAIN_TIME, default="06:00")
    end_time = models.TimeField(null=True, blank=True)
    day_of_the_week = models.CharField(choices=DAYS_OF_WEEK, max_length=100, default="Bez dna")
    type = models.ForeignKey('trainer.TrainingType', on_delete=models.SET_NULL, null=True, blank=True, default=0)
    owner = models.ForeignKey('gym.GymProfile', on_delete=models.SET_NULL, blank=True, null=True )
    created_by = models.ForeignKey('userauths.CustomUser', on_delete=models.CASCADE, blank=True, null=True )
    training_session_oid = ShortUUIDField(unique=True, length=6, max_length=20, alphabet="1234567890adasefgsthgtrgeag")
    show =  models.BooleanField(default=True)



    def __str__(self):
        return f"{self.id} - {self.training_session_oid}"


    def save(self, *args, **kwargs):
        """Automatically calculate the end_time using the training type's duration."""
        if self.start_time and self.type and self.type.duration:
            # Convert start_time to string and ensure HH:MM format (strip seconds if present)
            time_str = str(self.start_time)[:5]  # Takes "08:00" from "08:00:00" or "08:00"
            # Parse as HH:MM
            start_time_datetime = datetime.strptime(time_str, "%H:%M")
            # Add the duration (timedelta) to calculate end_time
            end_time_datetime = start_time_datetime + self.type.duration
            # Format end_time as HH:MM string and convert back to time object
            self.end_time = datetime.strptime(end_time_datetime.strftime("%H:%M"), "%H:%M").time()

        super().save(*args, **kwargs)
    


class PayForMe(models.Model):
    gift_id = ShortUUIDField(primary_key=True, length=6, max_length=20, alphabet="1234567890adasefgsthgtrgeag")
    user = models.OneToOneField('userauths.CustomUser', on_delete=models.CASCADE, null=True, blank=True)
    date =  models.DateField(default=timezone.now)


    def __str__ (self):
        return f"{self.gift_id} - {self.user}"
    




class TrainingBlock(models.Model):
    user = models.ForeignKey('member.Member', on_delete=models.SET_NULL, blank=True, null=True)
    gym = models.ForeignKey('gym.GymProfile', on_delete=models.SET_NULL, blank=True, null=True)
    training_ses = models.ForeignKey(TrainingSession, on_delete=models.SET_NULL,blank=True, null=True)
    date = models.DateField(default=timezone.now)
    training_block_id = models.UUIDField(primary_key=True, default=uuid.uuid1)
    gift = models.OneToOneField(PayForMe, on_delete=models.SET_NULL, blank=True, null=True)
    show = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.training_block_id}"



class ExerciseCategory(models.Model):
    name = models.CharField(max_length=100, unique=True, choices=EXERCISE_CATEGORY_CHOICES, default="NEZNAMY")
    description = models.TextField(blank=True, null=True)

    def __str__(self):
        return str(self.name)
    
    class Meta:
        verbose_name_plural = "Exercise Categories"


class ExerciseFocus(models.Model):
    focus = models.CharField(max_length=100, default="Cele telo")
    description = models.TextField(blank=True, null=True)
    image = models.FileField(upload_to='exercise_focus', blank=True, null=True)  # Fixed typo 'iamge'

    def __str__(self):
        return str(self.focus)
    
    class Meta:
        verbose_name_plural = "Exercise Focus"


class Exercise(models.Model):
    name = models.CharField(max_length=100, default="Neznamy Cvik")
    category = models.ManyToManyField(ExerciseCategory, blank=True) 
    focus = models.ManyToManyField(ExerciseFocus, blank=True)
    video_link = models.URLField(blank=True, null=True)
    description = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.name}"

    class Meta:
        ordering = ['name']


class Course(models.Model):
    owner = models.OneToOneField('userauths.CustomUser', on_delete=models.CASCADE, default=1)
    location = models.CharField(max_length=150, default="Online")
    gym = models.ForeignKey('gym.Gym', on_delete=models.SET_NULL, null=True, blank=True)
    date = models.DateTimeField(default=now)
    attendees = models.ManyToManyField(
        'userauths.CustomUser',
        related_name='attended_courses',
         blank=True
    )
    course_oid = ShortUUIDField( length=6, max_length=20, alphabet="1234567890adasefgsthgtrgeag")


class TrainingPlan(models.Model):
    pass



class TrainingDB(models.Model):
    training = models.ForeignKey(TrainingSession, on_delete=models.SET_NULL,blank=True, null=True)
    trainer = models.ForeignKey('trainer.Trainer', on_delete=models.SET_NULL,blank=True, null=True)
    date = models.DateField(default=timezone.now)
    attendance = models.IntegerField(default=0)
    trainingdb_oid = ShortUUIDField(primary_key=True, length=6, max_length=20, alphabet="1234567890adasefgsthgtrgeag")



    def __str__(self):
        
        return f"Training {self.trainingdb_oid} - {self.date} with attendance : {self.trainingdb_oid}"


    # def attendees(self):
    #     session_clients = TrainingBlock.objects.filter(training_ses=self.training)
    #     attendees_list = []

    #     for client in session_clients:
    #         attendees_list.append(client.member.id)
        
    #     return attendees_list



    def update_attendance(self):
        # Count attendees linked to this training session
        self.attendance = TrainingBlock.objects.filter(training_ses=self.training).count()
        self.save()




# class Cart(models.Model):
#     user = models.IntegerField(null=True, blank=True, max_length=3)
#     cart_id = ShortUUIDField(unique=True, length=6, max_length=20, alphabet="1234567890adasefgsthgtrgeag")
