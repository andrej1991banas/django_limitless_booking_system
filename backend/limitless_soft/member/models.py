from django.db import models
from userauths.models import CustomUser
import uuid
from django.db.models.signals import post_save
from shortuuid.django_fields import ShortUUIDField



# Define choices as a tuple of tuples
GENDER_CHOICES = (
    ('M', 'Muz'),
    ('F', 'Zena'),
    ('O', 'Ine'),
)


LEVEL_CHOICES = (
    ('No Level', 'No Level'),
    ('Modry', 'Modry'),
    ('Fialovy', 'Fialovy'),
    ('Zlty', 'Zlty'),
    ('Zeleny', 'Zeleny'),
    ('Cerveny', 'Cerveny'),
    ('Ruzovy', 'Ruzovy'),
    ('Biely', 'Biely'),
    ('Cierny', 'Cierny'),
    ('Strieborny', 'Strieborny'),
    ('Zlaty', 'Zlaty'),
)


class Member(models.Model):
    member_id = models.UUIDField(primary_key=True, default=uuid.uuid1)
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, null=True, blank=True)
    full_name = models.CharField(max_length=100, blank=True)
    training_count = models.IntegerField(default=0)
    client_level =models.CharField(choices=LEVEL_CHOICES,default=0,)
    date = models.DateTimeField(auto_now_add=True)
    image = models.ImageField(upload_to="user_folder", default="default-user.jpg", null=True, blank=True)
    location = models.CharField(null=True, blank=True, max_length=50)
    # IntegerField with choices
    fav_gym = models.ForeignKey('gym.GymProfile', blank=True, null=True, on_delete=models.SET_NULL)
    date_of_birth = models.DateField(blank=True, null=True)
    gender = models.CharField(max_length=1,choices=GENDER_CHOICES, default='O',)
    elit_level = models.BooleanField(default=False)



    def __str__(self):
        return f"Member: {self.user.full_name} | Training Count: {self.training_count}"


    def save(self, *args, **kwargs):
    # Sync Member's full_name with the related CustomUser's full_name
        if self.full_name == "" or self.full_name is None:
            self.full_name = self.user.full_name
        # Save changes in the related CustomUser

        super(Member, self).save(*args, **kwargs)  # Save the Member instance

        

class Profile (models.Model):
    pass 




class PasswordChange (models.Model):
    user = models.EmailField( max_length=200, null=True, blank=True)
    link = models.TextField(max_length=2000)
    used = models.BooleanField(default=False)
    






def create_user_profile(sender, instance, created, **kwargs):
    if created:
        Member.objects.create(user=instance)



post_save.connect(create_user_profile, sender=CustomUser)
# post_save.connect(save_user_profile, sender=CustomUser)

