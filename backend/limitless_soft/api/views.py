from datetime import datetime
from django.shortcuts import render
from api import serializer as api_serializer
from rest_framework_simplejwt.views import TokenObtainPairView

from userauths.models import CustomUser
from member import models as member_models
from trainer import models as trainer_models
from gym import models as gym_models
from training_ses import models as session_models

from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from django.template.loader import render_to_string
from .utils import generate_random_otp
from rest_framework import serializers
from django.core.mail import EmailMultiAlternatives
from rest_framework.response import Response
from rest_framework import status
import os
import logging
from django.http import JsonResponse
from django.conf import settings
from rest_framework import generics
from rest_framework.generics import RetrieveAPIView, UpdateAPIView, DestroyAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import NotAuthenticated, ValidationError, PermissionDenied, NotFound
from django.core.exceptions import ObjectDoesNotExist
from datetime import timedelta
from django.db import transaction
from django.http import Http404

logger = logging.getLogger(__name__)


#AUTH AND CUSTOMUSER APIs #########################

class GetAuthenticatedUserView(RetrieveAPIView):
    """ API view for render user data, it is not for actual authenticated user, as that is request.user"""
    permission_classes = [AllowAny]
    serializer_class = api_serializer.CustomUserMemberSerializer

    def get_object(self, *args, **kwargs):
        user_id = self.kwargs['user_id']
        user = CustomUser.objects.get(id=user_id)

        return user


# class GetAuthenticatedUserView(RetrieveAPIView):
#     """
#     API View to fetch data for the authenticated user only.
#     """
#     permission_classes = [AllowAny,]
#     serializer_class = api_serializer.CustomUserSerializer
    

#     def get_object(self, *args, **kwargs):
#         """Return the authenticated user's data with try/except for safety."""
#         try:
#             # Attempt to fetch the authenticated user
#             if not self.request.user or not self.request.user.is_authenticated:
#                 raise NotAuthenticated("Nie si prihlaseny ako pouzivatel")
#             # Get `user_id` from kwargs (e.g., passed in the URL as a parameter)
#             user_id = self.kwargs.get("user_id")

#             # Query the user from the database
#             user = CustomUser.objects.filter(id=user_id).first()

#             if not user:
#                 raise NotFound(f"Pouzivatel s ID {user_id} nebol najdeny.")

#             return user

#         except NotAuthenticated as e:
#             # Handle unauthenticated user explicitly
#             print(f"Authentication error: {str(e)}")
#             raise e  # Re-raise exception to let Django handle it

#         except Exception as e:
#             # Catch any unexpected exceptions
#             print(f"Unexpected error: {str(e)}")
#             raise e  # Re-raise to propagate
    


class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = api_serializer.MyTokenObtainPairSerializer



class RegisterView(generics.CreateAPIView):
    """"
    API for user creation and Member creation at the same time. Member linked with user instance
    """
    serializer_class = api_serializer.RegisterSerializer
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        try:
            serializer.is_valid(raise_exception=True)
            user = serializer.save()
            return Response({"message": "Pouzivatel uspesne registrovany."}, status=status.HTTP_201_CREATED)
        except serializers.ValidationError as e:
            # Catch validation errors from the serializer (e.g., password mismatch)
            return Response({"errors": e.detail}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            # Catch all other unexpected errors
            return Response({"errors": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        

        return user



class PasswordResetEmailVerifyAPIView(generics.RetrieveAPIView):
    #with retrieve api view we are getting only one object 
    permission_classes = [AllowAny]
    serializer_class = api_serializer.CustomUserSerializer

    def get_object(self):
        # using email as a username, is unique
        email = self.kwargs['email']

        # Fetch the user object
        user = CustomUser.objects.filter(email=email).first()
        if user is None:
            return Response({"error": "Pouzivatel nenajdeny."}, status=404)
        print (user)
        uuidb64 = user.pk
        refresh = RefreshToken.for_user(user)
        refresh_token = str(refresh.access_token)
        user.refresh_token = refresh_token
        user.otp = generate_random_otp() #call funciton t create variable otp for user 
        
        user.save()

        link = f"http://localhost:5173/create-new-password/?otp={user.otp}&uuidb64={uuidb64}&refresh_token={refresh_token}"
        # Decide whether to send email or return the link
        if settings.SEND_RESET_EMAIL:
            # Send the email (you can replace this block with email logic)
            subject = "Password Reset"
            message = f"Here is your password reset link: {link}"
            from_email = settings.DEFAULT_FROM_EMAIL
            recipient_list = [email]

            # Example of sending email via Django's EmailBackend
            from django.core.mail import send_mail
            send_mail(subject, message, from_email, recipient_list)

            return Response({"message": "Link pre zmenu tvojho hesla bol odoslany na tvoj email."}, status=status.HTTP_200_OK)
        else:
            # Simply return the reset link (frontend can handle this as needed)
            print("link ======", link)  # Debugging purpose
                
            return {"user": user.email, "link": link}
    

    def retrieve(self, request, *args, **kwargs):
        # Call the get_object method and handle the response
        data = self.get_object()
        if isinstance(data, Response):  # Check if data is already Response (e.g., error handling)
            return data
        return Response(data, status=status.HTTP_200_OK)

       

class PasswordChangeAPIView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = api_serializer.CustomUserSerializer

    def create(self,request, *args, **kwargs):
        payload = request.data
        otp = payload['otp']
        uuidb64 = payload['uuidb64']
        password = payload['password']

        user = CustomUser.objects.get(id=uuidb64, otp=otp)

        if user:
            user.set_password(password)
            user.otp = None

            user.save()

            return Response({"message" : "Heslo bolo uspesne zmenene."}, status=status.HTTP_201_CREATED)
        else:
            return Response({"message" : "Pouzivatel neexistuje"}, status=status.HTTP_404_NOT_FOUND)



class PasswordDataAPIView(generics.CreateAPIView):
    """ API view for creating passwordChange instance with link and user data"""

    permission_classes = [AllowAny]
    serializer_class = api_serializer.CustomUserSerializer
    queryset = member_models.PasswordChange.objects.all()

    def create(self, request, *args, **kwargs):
        # Access the data from request.data as a dictionary
        payload = request.data
        email = payload.get('user')  # Use 'user' key as per the provided data
        link = payload.get('link')   # Use 'link' key as per the provided data

        # Validate that email and link are provided
        if not email or not link:
            return Response(
                {"message": "Data od pouzivatela aj link pre zmenu hesla su potrebne"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Create and save PasswordChange instance
        password_data = member_models.PasswordChange()
        password_data.user = email
        password_data.link = link
        password_data.save()

        return Response(
            {"message": "Detaily pre zmenu hesla ulozene!"},
            status=status.HTTP_201_CREATED)

#MEMBER AND PROFILE APIs ########################




class GetMembersAPIView(generics.ListAPIView):
    """
    API to fecth all Members with details 
    """
    permission_classes = [AllowAny,]
    serializer_class = api_serializer.MemberSerializer
    queryset = CustomUser.objects.all()



class GetMemberProfileView(generics.RetrieveAPIView):
    """"
    API to fetch data from current logged in user and his profile data 
    """
    permission_classes = [IsAuthenticated,]
    serializer_class = api_serializer.MemberSerializer
    
    def get_object(self, *args, **kwargs):
        user_id = self.kwargs['user_id']

        # Ensure the user_id matches the authenticated user for security
        user = CustomUser.objects.get(id=user_id)

        return member_models.Member.objects.get(user=user)
        


class UpdateMemberProfile(generics.RetrieveUpdateAPIView):
    serializer_class = api_serializer.MemberSerializer
    permission_classes = [IsAuthenticated,]

    def get_object(self):
        user_id =self.kwargs['user_id']
        user = CustomUser.objects.get(id=user_id)
        gym = gym_models.GymProfile.objects.all()

        return member_models.Member.objects.get(user=user)
    
    def update(self, request, *args, **kwargs):

        member = self.get_object()
        full_name = request.data['full_name']
        fav_gym = request.data['fav_gym']
        gender = request.data['gender']
        location = request.data['location']

        member.full_name = full_name
        member.fav_gym = gym.objects.get(gym_name = fav_gym)
        member.gender = gender
        member.location = location
        member.save()

        return Response ({"message" : "Profil bol aktualizovany"}, status=status.HTTP_200_OK)

#TRAINER APIs ####################################


class CreateTrainerUserAPIView(generics.CreateAPIView):
    """ API for creation of the Porifle instance tanlged to the user instance"""
    serializer_class = api_serializer.TrainerSerializer
    queryset = trainer_models.Trainer.objects.all()
    permission_classes = [IsAuthenticated,]


    def create(self, request, *args, **kwargs):
        user_id = request.data['user_id']
        full_name = request.data['full_name']
        level = request.data['level']
        
        

        # qualification = trainer_models.TrainingType.objects.get(id=qualifications)
        user = CustomUser.objects.filter(id=user_id).first()

        trainer= trainer_models.Trainer()
        trainer.user = user
        trainer.full_name = full_name
        trainer.level = level

        trainer.save()

        return Response( {"message" : "Trener Vytvoreny"}, status=status.HTTP_201_CREATED)



class GetTrainerView(generics.RetrieveAPIView):
    """"
    API to fetch data from current logged in user and his trainer data 
    """
    permission_classes = [AllowAny,]
    serializer_class = api_serializer.CustomUserTrainerSerializer

    def get_object(self,  *args, **kwargs):
        """ Return the authenticated user and his member data"""
        user_id = self.kwargs['user_id']

        # Ensure the user_id matches the authenticated user for security
        if str(self.request.user.id) != str(user_id):
            raise generics.get_object_or_404(CustomUser, id=user_id, pk=self.request.user.id)
        return CustomUser.objects.get(id=user_id)
    


class GetTrainersListView(generics.ListAPIView):
    """ Public API for rendering all trainers but WITHOUT trainer details"""

    permission_classes = [AllowAny,]
    serializer_class = api_serializer.CustomUserTrainerSerializer


    def get_queryset(self):
        trainer = CustomUser.objects.filter(is_trainer=True)
        return trainer
    


class GetTrainerDetailView(generics.RetrieveAPIView):
    """API to render detail page for trainer and trainer profile"""

    permission_classes = [AllowAny]
    serializer_class = api_serializer.TrainerProfileSerializer

    def get_object(self, *args, **kwargs):
        user_id = self.kwargs['user_id']
        try:
            trainer = trainer_models.Trainer.objects.get(user=user_id)
            trainer_profile = trainer_models.TrainerProfile.objects.get(trainer=trainer)
            print ("data data ", trainer_profile)
            return trainer_profile
        except trainer_models.Trainer.DoesNotExist:
            raise Http404("Trener nebol najdeny")
        except trainer_models.TrainerProfile.DoesNotExist:
            raise Http404("Trenersky profil k tomuto trenerovi este neexistuje")




class UpdateTrainerView(generics.UpdateAPIView):
    queryset = trainer_models.Trainer.objects.all()
    serializer_class = api_serializer.TrainerSerializer
    permission_classes = [IsAuthenticated,]

    def get_object(self):
        user=self.request.user
        return trainer_models.Trainer.objects.get(user=user)
    


# class UpdateTrainerSessionView(generics.UpdateAPIView):
#     """ Api view for updateing session_count for trainer after finishing the training session"""
#     queryset = trainer_models.Trainer.objects.all()
#     serializer_class = api_serializer.TrainerSerializer
#     permission_classes = [IsAuthenticated,]

#     def get_object(self):
#         user=self.request.user
#         trainer = trainer_models.Trainer.objects.get(user=user)
#         trainer.session_count +=1
#         trainer.save()

#         return trainer_models.Trainer.objects.get(user=user)
    


class DeleteTrainerView(generics.DestroyAPIView):
    """ API cal for deleting trainer model instance"""
    permission_classes = [IsAuthenticated]  # Allow only logged-in users to delete gyms
    queryset = trainer_models.Trainer.objects.all()  # Define the queryset for the view
    serializer_class = api_serializer.CustomUserTrainerSerializer

    
    def get_object(self):

        trainer_id = self.kwargs['trainer_id']
        # Fetch the gym object based on the primary key ('pk') passed in the URL
        trainer = trainer_models.Trainer.objects.get(trainer_id=trainer_id)

        # Check if the logged-in user is the owner of the gym
        if trainer.user != self.request.user:
            raise PermissionDenied("Nemas opravnenie vymazat tento trenersky profil.")

        return trainer




# GYM APIs########################################

class GymCreateView(generics.CreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = api_serializer.GymSerializer


    def perform_create(self, serializer):
        # Automatically set the owner to the currently authenticated user
        serializer.save(owner=self.request.user)



class GymDetailView(generics.RetrieveUpdateAPIView):
    permission_classes=[AllowAny]
    serializer_class = api_serializer.GymProfileSerializer

    def get_object(self):
        gym_id =self.kwargs['id']

        return gym_models.GymProfile.objects.get(id=gym_id)

       
           

class GymDeleteView(DestroyAPIView):
    serializer_class = api_serializer.GymSerializer
    permission_classes = [IsAuthenticated]  # Allow only logged-in users to delete gyms
    queryset = gym_models.Gym.objects.all()  # Define the queryset for the view

    def get_object(self):
        # Fetch the gym object based on the primary key ('pk') passed in the URL
        gym = super().get_object()

        # Check if the logged-in user is the owner of the gym
        if gym.owner != self.request.user:
            raise PermissionDenied("Nemas opravnenie vymazat tento gym.")

        return gym



class GetGymsListView(generics.ListAPIView):
    """ Public API for rendering all trainers"""
    queryset = gym_models.GymProfile.objects.all()
    permission_classes = [AllowAny,]
    serializer_class = api_serializer.GymProfileSerializer


#TRAINING SESSION APIs ###########################################


class CreateTrainingSesAPIView(generics.CreateAPIView):
    """
    API views for training session creation, it will show up on the page as the trainng session
    clients can book their lesson within
    """
    serializer_class=api_serializer.TrainingSessionSerializer
    permission_classes = [IsAuthenticated,]
    queryset = session_models.TrainingSession.objects.all()


    def create(self, request, *args, **kwargs):
        # Validate and convert start_time to a valid `datetime.time` object
        start_time = request.data['start_time']
        
        try:
            start_time = datetime.strptime(start_time, "%H:%M").time()
        except ValueError:
            raise ValidationError({"start_time": "Invalid time format. Use HH:MM (e.g., 06:00)."})

        day = request.data['day_of_the_week']
        created_by = request.data['created_by']
        owner = request.data['owner']
        type_train = request.data['type']

        user = CustomUser.objects.get(id=created_by)
        gym = gym_models.GymProfile.objects.get(facility=owner)
        type = trainer_models.TrainingType.objects.get(id=type_train)
        
        session = session_models.TrainingSession()

        session.start_time = str(start_time)[:5]
        session.day_of_the_week = day
        session.type = type
        session.owner = gym
        session.created_by = user
        print (session.start_time)
        session.save()

        return Response({"message": "Training session created."}, status=status.HTTP_201_CREATED)
        


class TrainingSessionListAPIView(generics.ListAPIView):
    """ 
    API view for rendering all trainng sessions filtered by gym_ID
    """
    permission_classes=[AllowAny,]
    serializer_class = api_serializer.TrainingSessionSerializer
    
    
    def get_queryset(self,*args, **kwargs):
        id = self.kwargs['gym_id']

        return session_models.TrainingSession.objects.filter(owner__id=id)


class TrainingSessionUpdateAPIView(generics.RetrieveUpdateAPIView):
    """ API view for updating the state of the session from show==true to show== false to not render the sessison in case trainer want to cancel the trainig"""

    serializer_class = api_serializer.TrainingSessionSerializer
    permission_classes = [IsAuthenticated]


    def get_object(self): 
        """Retrieve the TrainingSession object based on session_oid from URL kwargs."""

        session_oid = self.kwargs.get('session_oid')
        if not session_oid:
            raise ValidationError({"error": "session_oid je potrebne"})
        
        try: 
            session = session_models.TrainingSession.objects.get(training_session_oid = session_oid)
            return session
        except session_models.TrainingSession.DoesNotExist:
            raise NotFound({"error": "Trening nenajdeny"})
        
    
    def update(self, request, *args, **kwargs):
        """ update training session to show==False, for not rendering the training session"""
        user_id = self.request.data['user_id']
        if not user_id:
            raise ValidationError({"error": "user_id is required"})
        
        try:
            session = self.get_object()

            user = CustomUser.objects.get(id=user_id)
            if user.id != session.created_by.id:
                 raise PermissionDenied({"error": "Musíš byť prihlásený ako tréner daneho treningu"})

            
            with transaction.atomic():
                session.show = False
                session.save()

            return Response({"message": "Tréning zruseny"}, status=status.HTTP_200_OK)

        except member_models.CustomUser.DoesNotExist:
            raise NotFound({"error": "User not found"})
        except Exception as e:
            return Response(
                {"error": f"Failed to update: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        



class TrainingSessionDetailAPIView(generics.RetrieveAPIView):
    serializer_class=api_serializer.TrainingSessionSerializer
    permission_classes = [IsAuthenticated,]
    
    def get_object (self):
        if not self.request.user.is_authenticated:
            return Response({"message": "Nie si prihlaseny. Prihlas sa pre rezervaciu."}, status=status.HTTP_401_UNAUTHORIZED)

        session_id  = self.kwargs['session_id']

        
        session = session_models.TrainingSession.objects.get( training_session_oid= session_id)

        return session



class ListTrainingBlockAPIView(generics.ListCreateAPIView):
    """
    API view for cereating trainng block, which will asing to the trainng session, and will consist of data from user and trainer
    """
    permission_classes = [IsAuthenticated,]
    serializer_class = api_serializer.TrainingBlockSerializer
    queryset= session_models.TrainingBlock.objects.all()


    def get_queryset(self):
        
        session_id = self.kwargs['session_id']

        return session_models.TrainingBlock.objects.filter(training_ses__training_session_oid=session_id)




class CreateTrainingBlockAPIView(generics.CreateAPIView):
    permission_classes = [IsAuthenticated,]
    serializer_class = api_serializer.TrainingBlockSerializer
    queryset = session_models.TrainingBlock.objects.all()


    def create(self, request, *args, **kwargs):
        # Extract gym_id from URL kwargs
        gym_id = request.data['gym_id']
        if not gym_id:
            return Response(
                {"error": "Zaradenie nebolo najdene."},
                status=status.HTTP_400_BAD_REQUEST
            )

        

        # Extract validated data
        member_id = request.data['member_id']
        print ("user_ID++++++++++++++++++++++++++", member_id)
        session_id = request.data['session_id']

        try:
            # Fetch gym
            gym = gym_models.GymProfile.objects.get(id=gym_id)

            # Fetch user and training session
            user = member_models.Member.objects.get(member_id=member_id)

            session = session_models.TrainingSession.objects.filter(
                training_session_oid=session_id
            ).first()
            
            block = session_models.TrainingBlock(
                user=user,
                gym=gym,
                training_ses=session
            )
            block.save()

            return Response(
                {"message": "Vaša rezervácia bola vytvorená."},
                status=status.HTTP_201_CREATED
            )

        except ObjectDoesNotExist as e:
            return Response(
                {"error": f"Invalid data: {str(e)}"},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {"error": f"An unexpected error occurred: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )




class BlocksForSessionAPIView(generics.ListAPIView):
    """"
    API view to list only block for ceratin Training session and returning list of users
    """
    permission_classes = [IsAuthenticated,]
    serializer_class =api_serializer.TrainingBlockSerializer
    

    def get_queryset(self, *args, **kwargs):
        # Get gym_id and session_id from the URL
       
        session_id = self.kwargs.get('session_id')

        # Filter the queryset
        return session_models.TrainingBlock.objects.filter(
            training_ses_id=session_id  # Ensure this matches the FK or field in your model
        )

    def get(self, request, *args, **kwargs):
        # Extract gym_id and session_id from the URL
        gym_id = self.kwargs.get('gym_id')
        session_id = self.kwargs.get('session_id')

        # Validate gym_id and session_id
        if not gym_id:
            return Response(
                {"message": "Zariadenie nebolo najdene."},
                status=status.HTTP_404_NOT_FOUND
            )
        if not session_id:
            return Response(
                {"message": "Ziadne treningove hodiny pre tento gym."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Call the parent implementation to handle the actual serialization and response
        return super().get(request, *args, **kwargs)
            
    


class DeleteTrainingBlockAPIView(generics.DestroyAPIView):
    permission_classes=[IsAuthenticated]
    serializer_class = api_serializer.TrainingBlockSerializer
    
    
    def get_object(self):
        block_id = self.kwargs.get('training_block_id')


        try:
            block = session_models.TrainingBlock.objects.get(training_block_id=block_id)
            logger.debug(f"Found block: {block}, User ID: {self.request.user.id}")
        except session_models.TrainingBlock.DoesNotExist:
            raise NotFound({"message": "Rezervacia nebola najdena."})

        # Check if the authenticated user has permission to delete the block
        if block.user.user.id != self.request.user.id:
            if self.request.user.is_trainer != True:
                return block
            else:
                raise PermissionDenied({"message": "Nemas opravnenie vymazat tuto rezervaciu."})

        return block
    


class UpdateTrainingBlockAPIView(generics.RetrieveUpdateAPIView):
    """ API view for update block for training session so after click on button nad update training count and membership will block disappear"""

    serializer_class = api_serializer.TrainingBlockSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        """Retrieve the TrainingBlock object based on training_block_id from URL kwargs."""
        training_block_id = self.kwargs.get('training_block_id')
        if not training_block_id:
            raise ValidationError({"error": "training_block_id is required"})

        try:
            block = session_models.TrainingBlock.objects.get(training_block_id=training_block_id)
            return block
        except session_models.TrainingBlock.DoesNotExist:
            raise NotFound({"error": "Training block not found"})



    def update(self, request, *args, **kwargs):
        """Update training block to show= False, so I will not see it in train session schedule"""

        user_id = self.request.data['user_id']

        if not user_id:
            raise ValidationError({"error": "user_id is required"})

        try:
            user = CustomUser.objects.get(id=user_id)
            # if not user.is_trainer:
            #     raise PermissionDenied({"error": "Musíš byť prihlásený ako tréner"})

            block = self.get_object()
            with transaction.atomic():
                block.show = False
                block.save()

            return Response({"message": "Tréning zapísaný ako neviditeľný"}, status=status.HTTP_200_OK)

        except member_models.CustomUser.DoesNotExist:
            raise NotFound({"error": "User not found"})
        except Exception as e:
            return Response(
                {"error": f"Failed to update: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR)




class CreateDBSessionAPIView(generics.CreateAPIView):
    """
    API view that handles the creation of TrainingDB session.
    Trainer must be the authenticated user and linked to the training session.
    """
    permission_classes = [IsAuthenticated]  # Allows access to everyone
    serializer_class = api_serializer.TrainingDBSerializer
    queryset = session_models.TrainingBlock.objects.all()


    def create(self, request, *args, **kwargs):

        training_id = request.data['training_session_oid']
        trainer = request.data['user_id']
        
        user = CustomUser.objects.get(id = trainer)

        if  user.is_trainer is False:
            return Response(
                {"error": "Musis byt prihlaseny ako trener"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try: 
            #fetch data according to train ses 
            
            training = session_models.TrainingSession.objects.get(training_session_oid=training_id)
            blocks  = session_models.TrainingBlock.objects.filter(training_ses=training)
            trainer = trainer_models.Trainer.objects.get(user=user)


            blockDB = session_models.TrainingDB(
                    training=training,
                    trainer=trainer,
                    attendance=blocks.count(),
                )
            blockDB.save()

            trainer.session_count += 1
            trainer.save()

            return Response(
                {"message": "Treingove statistiky zaznamenane"},
                status=status.HTTP_201_CREATED
            )

        
        except ObjectDoesNotExist as e:
                return Response(
                {"error": f"Invalid data: {str(e)}"},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
                return Response(
                {"error": f"An unexpected error occurred: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )




class CreateMembershipAPIView(generics.CreateAPIView):
    """"
    API views for cratig membershipcount model instance, tangled it with user and get the end date for the membership
    """

    permission_classes = [IsAuthenticated]  # Allows access to everyone
    serializer_class = api_serializer.MembershipSerializer
    queryset = gym_models.Membership.objects.all()

    def create(self, request):

        user_id = request.data['user_id']
        name = request.data['sub_name']
        valid_in = request.data['valid_id']
        count = request.data['membership_count']
    


        try:
            owner = CustomUser.objects.get(id=user_id)
            gym = gym_models.GymProfile.objects.get(id=valid_in)

            membership = gym_models.Membership(
                owner=owner,
                name = name,
                valid_in = gym,
                membership_count = count
            )
            membership.save()

           

            # Set the end_date using the end_time method
            membership.end_time()

           
            return Response({"message": "Permanentka vytvorena"}, status=status.HTTP_201_CREATED)


        except ObjectDoesNotExist as e:
            return Response(
                {"error": f"Invalid data: {str(e)}"},
                status=status.HTTP_404_NOT_FOUND)
        
        except Exception as e:
            return Response(
                {"error": f"An unexpected error occurred: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        


class BookingUpdateMemberAPIView(generics.RetrieveUpdateAPIView):
    """ API view for update member training count and membership count if exists after training session"""

    serializer_class = api_serializer.MemberSerializer
    permission_classes = [IsAuthenticated]

        
    def update(self, request, *args, **kwargs):
        """Update training_count and remaining_sessions atomically."""
        user_id = self.request.data.get('user_id')
        if not user_id:
            raise ValidationError({"error": "user_id is required"})

        try:
            user = CustomUser.objects.get(id=user_id)
            member = member_models.Member.objects.get(user=user)
            
            transaction.atomic()
            member.training_count += 1
            member.save()



            membership = gym_models.Membership.objects.filter(owner=user, active=True).first()
            print (membership)
            # Decrement remaining_sessions if membership exists
            if membership:
                if membership.remaining_sessions > 0:
                    membership.remaining_sessions -= 1
                    membership.save()
                
                else:
                    membership.active = False
                    membership.save()
                    raise ValidationError({"error": "Ziadne volne vstupy na permanentke"})
                 
            
            
            return Response({"message": "Trening zapisany"}, status=status.HTTP_200_OK)
    
        
        except CustomUser.DoesNotExist:
            raise NotFound({"error": "User not found"})
        except member_models.Member.DoesNotExist:
            raise NotFound({"error": "Member not found"})
        


class ListMembershipAPIView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = api_serializer.MembershipSerializer

    def get_queryset(self, *args, **kwargs):

        # Filter the queryset
        return gym_models.Membership.objects.all()
    












""" Maybe options for booking system and asinging the entry to the user, or user delete his order in booking system"""

"""
class CartAPIView(generics.CreateAPIView):
    serializer_class = api_ser.CartSerializer
    queryset = api_models.Cart.objects.all()
    permission_classes = [AllowAny,]

    # i use request for create API view, beacause API will excepting data from aanother application
    def create (self, request, *args, **kwargs):
        course_id = request.data['course_id']
        user_id = request.data['user_id']
        price = request.data['price']
        country_name = request.data['country_name']
        cart_id = request.data['cart_id']

        course = api_models.Course.filter(id=course_id).first()
        user = CustomUser.objects.get(id=user_id)

        if user_id !="undefined":
            user = CustomUser.objects.filter(id=user_id).fisrt()
        else:
            user=None

        try:
            country_object = api_models.Country.objects.filter(name=country_name).first()
            country=country_object.name

        except:
            country_object = None
            country = "Slovakia"

        
        if country_object:
            tax_rate = country_object.tax_rate/100

        else:
            tax_rate = 0.23

        cart = api_models.Cart.objects.filter(cart_id=cart_id, course=course).first()

        if cart:
            cart.course=course
            cart.user=user
            cart.price=price
            cart.tax_fee=Decimal(price)*Decimal(tax_rate)

            cart.country = country
            cart.cart_id = cart_id
            cart.total = Decimal(cart.price) + Decimal(cart.tax_fee)
            cart.save()

            return Response( {"message" : "Cart Updated Successfuly"}, status=status.HTTP_200_OK)
        
        else:
            cart = api_models.Cart()

            cart.course=course
            cart.user=user
            cart.price=price
            cart.tax_fee=Decimal(price)*Decimal(tax_rate)

            cart.country = country
            cart.cart_id = cart_id
            cart.total = Decimal(cart.price) + Decimal(cart.tax_fee)
            cart.save()

            return Response( {"message" : "Cart Created Successfuly"}, status=status.HTTP_201_CREATED)



class CartListAPIView(generics.ListAPIView):
    serializer_class = api_ser.CartSerializer
    permission_classes = [AllowAny,]
    
    def get_queryset(self):
        cart_id = self.kwargs['cart_id']

        queryset = api_models.Cart.objects.filter(cart_id=cart_id)

        return queryset



class CartItemDeleteAPIView(generics.DestroyAPIView):
    serializer_class=api_ser.CartSerializer
    permission_classes=[AllowAny,]

    def get_object(self):
        cart_id = self.kwargs['cart_id']
        user_id = self.kwargs['user_id']

        return api_models.Cart.objects.filter(cart_id=cart_id, user=user_id).first()
    """