from django.db import models
import uuid



LEVEL_TRAINERS=(
    ('1', 'Instruktor trener Limitless'),
    ('2', 'Trener Limitless'),
    ('3', 'Hlavny trener Limitless'),
)



TRAIN_TYPE_CHOICES = (
        ("Klasický tréning Limitless", "Klasický tréning Limitless"),
        ("Kondičný tréning Limitless", "Kondičný tréning Limitless"),
         ("Vytrvalostný tréning Limitless", "Vytrvalostný tréning Limitless"),
        ("Izometrický tréning Limitless", "Izometrický tréning Limitless"),
        ("Kruhový tréning Limitless", "Kruhový tréning Limitless"),     
    )



class TrainingType(models.Model):
    name = models.CharField(choices=TRAIN_TYPE_CHOICES ,max_length=100, default="Klasický tréning Limitless")
    description = models.TextField(blank=True, null=True)
    duration = models.DurationField(null=True, blank=True)


    def __str__(self):
        return self.name


class Trainer(models.Model):
    trainer_id = models.UUIDField(primary_key=True, default=uuid.uuid1)
    user = models.OneToOneField('userauths.CustomUser',on_delete=models.SET_DEFAULT,default=999)
    full_name = models.CharField(max_length=100, blank=True, null=True)
    level = models.CharField(
        choices=LEVEL_TRAINERS,
        max_length=50,
        default='1'
    )
    # qualifications = models.ManyToManyField(TrainingType, related_name='trainers', default="Ziadne")
    session_count = models.IntegerField(default=0)
    date_created = models.DateTimeField(default=None, blank=True, null=True)
    
    def __str__(self): 
        return f"{self.full_name}, level:{self.level}, ses:{self.session_count}"
    

    def save(self, *args, **kwargs):
    # Sync Trainer's full_name with the related CustomUser's full_name
        if self.full_name == "" or self.full_name is None:
            self.full_name = self.user.full_name
        else:
            # Update the related CustomUser's full_name if Member's full_name changes
            if self.user.full_name != self.full_name:
                self.full_name = self.full_name.title()
                self.user.full_name = self.full_name.title()
                self.user.save()  # Save changes in the related CustomUser

        super(Trainer, self).save(*args, **kwargs) 



class TrainerProfile(models.Model):
    trainer = models.OneToOneField(Trainer, on_delete=models.CASCADE, related_name='trainer_profile')
    image = models.FileField(upload_to='trainer_profile/', blank=True, null=True)
    location = models.ForeignKey('gym.GymProfile', on_delete=models.CASCADE, blank=True, null=True)
    address = models.CharField(max_length=200, blank=True, null=True)
    trainer_bio = models.TextField(max_length=1500, blank=True, null=True)
    trainer_profile_id = models.UUIDField(primary_key=True, default=uuid.uuid1)

        
    def __str__(self): 
        return f"{self.trainer.full_name}, {self.location}"
