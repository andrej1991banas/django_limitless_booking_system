from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
import uuid
# from member.models import Profile
from datetime import timedelta


MEMBERSHIPS = (
   ( 'Mesacna permanentka', 'Mesacna permanentka'),
   ('5 vstupova permanentka', '5 vstupova permanentka'),
   ('10 vstupova permanentka', '10 vstupova permanentka'),
)


class Gym (models.Model):
    gym_id = models.UUIDField(primary_key=True, default=uuid.uuid1)
    owner = models.ForeignKey('userauths.CustomUser', on_delete=models.CASCADE, null=True, blank=True)
    # trainer = models.ForeignKey()
    logo = models.ImageField(default="default.jpg", null=True, blank=True)
    date = models.DateTimeField(auto_now_add=True)
    location = models.CharField(blank=True, null=True)
    address = models.TextField(max_length=500, null=True, blank=True)
    ico = models.IntegerField(
        validators=[
            MinValueValidator(11111111),              # Minimum value
            MaxValueValidator(99999999),       # Maximum value (8 digits)
        ],
        unique=True,                        
        null=True,                          
        blank=True,                         
    )

    def __str__(self):
        return f"{self.ico} , {self.location}"


class GymProfile (models.Model):
    facility = models.ForeignKey(Gym, on_delete=models.CASCADE)
    gym_name = models.CharField(blank=True, null=True)
    gallery = models.FileField(upload_to="gym_folder", blank=True, null=True)
    established = models.DateField(blank=True, null=True)
    description = models.TextField(max_length=1500)
    opening_hours = models.TextField(max_length=600)
    # trainings_in = models.ForeignKey(Training_ses, on_delete=models.SET_NULL, blank=True, null=True)
    
    def __str__(self):
        return f"{self.gym_name} - {self.facility.location}"


class Membership(models.Model):
    owner = models.ForeignKey('userauths.CustomUser', on_delete=models.SET_NULL, blank=True, null=True, related_name='memberships')
    membership_id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    name = models.CharField(choices=MEMBERSHIPS,default=0,)
    start_date = models.DateTimeField(auto_now_add=True)
    end_date = models.DateTimeField(blank=True, null=True)
    valid_in = models.ForeignKey(GymProfile, blank=True, null=True, on_delete=models.CASCADE)
    remaining_sessions = models.IntegerField(default=0)
    active = models.BooleanField(default=True)
    
    #set the end date automatically 60 days from the start date of creation of the membership
    def save(self, *args, **kwargs):
        if not self.end_date and self.start_date:
            self.end_date = self.start_date + timedelta(days=60)
        super().save(*args, **kwargs)


    def __str__(self):
        return f"{self.membership_id} - {self.remaining_sessions}"



class Membership_count(models.Model):
    pass
    


class Coupon(models.Model):
    creator = models.ForeignKey(Gym, on_delete=models.SET_NULL, null=True, related_name="coupon_creator")
    # Many-to-many relationship with User model for users who used the coupon
    used_by = models.ManyToManyField('userauths.CustomUser', blank=True)
    code = models.CharField(max_length=1000)
    discount = models.IntegerField(default=1)
    date = models.DateTimeField(auto_now_add=True)
    active = models.BooleanField(default=True)

    # Method to return a string representation of the object
    def __str__(self):
        return f"{self.creator} - {self.code}"



class Event (models.Model):
    creator = models.ForeignKey(Gym, on_delete=models.SET_NULL, null=True, related_name="event_creator")
    name = models.CharField(max_length=200)
    location = models.CharField(max_length=600)
    address = models.CharField(max_length=600)
    desription = models.TextField(max_length=2000)
    date = models.DateTimeField(blank=True, null=True)
    active = models.BooleanField(default=True)


    # Method to return a string representation of the object
    def __str__(self):
        return f"{self.creator} - {self.code}"
    




class Product(models.Model):
    pass

class CategoryProdut(models.Model):
    pass
