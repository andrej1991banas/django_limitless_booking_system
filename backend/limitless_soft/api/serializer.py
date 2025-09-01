from rest_framework import serializers
from userauths.models import CustomUser
from member.models import Profile, Member
from gym.models import Gym, GymProfile, Membership, Membership_count, Coupon, Event, Product, CategoryProdut
from training_ses.models import TrainingSession, TrainingDB, TrainingPlan,TrainingBlock, Exercise,ExerciseFocus,ExerciseCategory,Course
from trainer.models import Trainer, TrainerProfile, TrainingType

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth.password_validation import validate_password
from .utils import validate_full_name




class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    #rewritting serializer for token creation to add custom data like full_name and email
    #and id, the default for not adjusted srializer is id, type token and exp 
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['full_name'] = user.full_name
        token['email'] = user.email

        return token 



class RegisterSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(validators=[validate_full_name])
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = CustomUser
        fields = ['full_name', 'email', 'password', 'password2']

    def validate(self, attr):
        if attr['password'] != attr['password2']:
            raise serializers.ValidationError({"password": "Hesla sa nezhoduju"})
        return attr
    
    def create(self, validated_data):
        # Use the formatted full_name (already processed by validator)
       
        user = CustomUser.objects.create(
            full_name = validated_data['full_name'],
            email = validated_data['email'],
        )
        
        user.username=user.email

        # Set password securely
        user.set_password(validated_data['password'])
        user.save()

        return user
    


class CustomUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = '__all__'



class CreateMemberSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(validators=[validate_full_name])
    


class GymSerializer(serializers.ModelSerializer):
    class Meta:
        model = Gym
        fields = ['owner', 'gym_id', 'ico', 'location', 'address', 'logo', 'date']
        read_only_fields = ['gym_id', 'owner', 'date', 'ico']

        # Optional validation example: Ensure ICO is unique, if not handled in DB definition properly
    def validate_ico(self, value):
        if Gym.objects.filter(ico=value).exists():
            raise serializers.ValidationError("Gym s tymto ICO uz existuje.")
        return value



class GymProfileSerializer(serializers.ModelSerializer):
    facility = GymSerializer(read_only=True)
    class Meta:
        model = GymProfile
        fields = ['id', 'facility', 'gym_name', 'established', 'description', 'opening_hours', 'gallery']



class CustomUserMemberSerializer(serializers.ModelSerializer):

    class Meta:
        model = CustomUser
        fields = [
            'id',
            'full_name',
            'email',
            'otp',
            'is_trainer',
            'is_trainer_level_3',
        ]



class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = '__all__'



class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = '__all__'



class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = '__all__'



class CategoryProdutSerializer(serializers.ModelSerializer):
    class Meta:
        model = CategoryProdut
        fields = '__all__'



class TrainingTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = TrainingType
        fields = '__all__'



class TrainerSerializer(serializers.ModelSerializer):

    class Meta:
        model = Trainer
        fields = ['trainer_id','user', 'full_name', 'level', 'session_count', 'date_created']



class TrainerProfileSerializer(serializers.ModelSerializer):
    trainer =TrainerSerializer(read_only=True)
    location = GymProfileSerializer(read_only=True)

    class Meta:
        model = TrainerProfile
        fields = ['trainer', 'image', 'location', 'address', 'trainer_bio', 'trainer_profile_id']




class ExerciseCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ExerciseCategory
        fields = '__all__'



class ExerciseFocusSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExerciseFocus
        fields = '__all__'



class ExerciseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Exercise
        fields = '__all__'



class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = '__all__'

   

class CustomUserTrainerSerializer(serializers.ModelSerializer):
    trainer = TrainerSerializer(read_only=True)
    

    class Meta:
        model = CustomUser
        fields = [
            'id',
            'full_name',
            'email',
            'otp',
            'is_trainer',
            'is_trainer_level_3',
            'trainer',
        ]



class TrainingSessionSerializer(serializers.ModelSerializer):
    owner = GymProfileSerializer(read_only=True)
    type = TrainingTypeSerializer(read_only=True)
    created_by = CustomUserTrainerSerializer(read_only=True)
    
    class Meta:
        model = TrainingSession
        fields = '__all__'



class TrainingDBSerializer(serializers.ModelSerializer):
    training = TrainingSessionSerializer(read_only=True)

    class Meta:
        model = TrainingDB
        fields = '__all__'
        read_only_fields = ['attendance', 'trainingdb_oid']  # These will be automatically managed


class MembershipSerializer(serializers.ModelSerializer):
    
    valid_in = GymProfileSerializer(read_only=True)
    
    class Meta:
        model = Membership
        fields = '__all__'



class CustomUserMemberSerializer(serializers.ModelSerializer):
    membership = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = [
            'id',
            'full_name',
            'email',
            'otp',
            'is_trainer',
            'is_trainer_level_3',
            'membership',  
        ]

    def get_membership(self, obj):
        # Get the first membership where the user is the owner
        membership = obj.memberships.order_by('-start_date').first()  # Uses related_name='memberships'
        if membership:
            return MembershipSerializer(membership).data
        return None



class MemberSerializer(serializers.ModelSerializer):
    fav_gym = GymProfileSerializer(read_only=True)
    user = CustomUserMemberSerializer(read_only=True)



    class Meta:
        model = Member
        fields =[
            'member_id',
            'full_name',
            'training_count',
            'client_level',
            'date',
            'image',
            'location',
            'fav_gym',
            'date_of_birth',
            'gender',
            'elit_level',
            'user',   
        ]
       
        ordering = ['training_count']



class TrainingBlockSerializer(serializers.ModelSerializer):
    user = MemberSerializer(read_only=True)
    training_ses = TrainingSessionSerializer(read_only=True)
    gym = GymProfileSerializer(read_only=True)
    class Meta:
        model = TrainingBlock
        fields = ['user', 'gym', 'training_ses', 'date', 'training_block_id', 'show']




