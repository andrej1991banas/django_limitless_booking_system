from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db.models.signals import post_save



class CustomUser(AbstractUser):
    username = models.CharField(unique=True)
    email = models.EmailField(unique=True, max_length=100)
    full_name = models.CharField( max_length=100)
    otp = models.CharField(unique=True, max_length=100, blank=True, null=True)
    is_trainer = models.BooleanField(default=False)
    is_trainer_level_3 = models.BooleanField(default=False)
    membership = models.ForeignKey('gym.Membership', on_delete=models.SET_NULL, blank=True, null=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['full_name', 'username']  




    def __str__(self):
        return f"{self.id} - {self.email}"

    def save(self, *args, **kwargs):
        # Format full_name to title case automatically
        if self.full_name:
            self.full_name = self.full_name.title()

        super(CustomUser, self).save(*args, **kwargs)

