from api import views as api_views
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView




urlpatterns = [
    #basic general views



    #auth views
    path('user/token/', api_views.MyTokenObtainPairView.as_view(), name='access-token'),
    path('user/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('user/register/', api_views.RegisterView.as_view(), name='register'),
    # path('user/update/', api_views.CustomUserUpdateView.as_view(), name='update-user'),
    path('user/password-reset/<email>/', api_views.PasswordResetEmailVerifyAPIView.as_view(), name='reset-password'),
    path('user/password-change/', api_views.PasswordChangeAPIView.as_view(), name='change-password'),
    path('user/password-data-save/', api_views.PasswordDataAPIView.as_view(), name='change-password-data'),

    


    #members and profiles views
    # AUTHENTINCATED members
    path('user/<user_id>/', api_views.GetAuthenticatedUserView.as_view(), name='user'),
    # path('member/create/profile/<user_id>/', api_views.CreateProfileUserAPIView.as_view(), name='create-profile-member'),
    path('member/profile/<user_id>/', api_views.GetMemberProfileView.as_view(), name='member-profile'),
    path('member/profile-update/<user_id>/', api_views.UpdateMemberProfile.as_view(), name='member-profile-update'),

   
    
    #trainers views
    # AUTHENTINCATED 
    path('trainer/create/', api_views.CreateTrainerUserAPIView.as_view(), name='trainer-create'),
    path('trainer/profile/<user_id>/', api_views.GetTrainerView.as_view(), name='trainer-detail'),
    path('trainer/update/<user_id>/', api_views.UpdateTrainerView.as_view(), name='trainer-update'), 
    # path('trainer/update/sessions/<user_id>/', api_views.UpdateTrainerSessionView.as_view(), name='trainer-update-sessions'), 
    path('trainer/delete/<trainer_id>/', api_views.DeleteTrainerView.as_view(), name='trainer-delete'),
    




    #gym views
    path('gym/create/', api_views.GymCreateView.as_view(), name='gym-create'),
    path('gym/detail/<id>/', api_views.GymDetailView.as_view(), name='gym-detail'),
    
    path('gym/delete/<id>/', api_views.GymDeleteView.as_view(), name='gym-delete'),
    path('gym/memmbership/', api_views.ListMembershipAPIView.as_view(), name='memberships'),
    



    # training session APIs
    path('training/create-session/', api_views.CreateTrainingSesAPIView.as_view(), name='create-session'),
    path('training/sessions/<gym_id>/', api_views.TrainingSessionListAPIView.as_view(), name='sessions-gym'),
    path('training/sessions/update/<session_oid>/', api_views.TrainingSessionUpdateAPIView.as_view(), name='sessions-update'),
    path('training/session/detail/<session_id>/', api_views.TrainingSessionDetailAPIView.as_view(), name='session-detail'),
    path('training/bookings/list/<session_id>/', api_views.ListTrainingBlockAPIView.as_view(), name='book-sessions-list'),
    path('training/booking/creation/', api_views.CreateTrainingBlockAPIView.as_view(), name='book-create'),
    path('training/booking/update/<training_block_id>/', api_views.UpdateTrainingBlockAPIView.as_view(), name='book-update'),
    path('training/booking/delete/<training_block_id>/', api_views.DeleteTrainingBlockAPIView.as_view(), name='delete-session'),
    path('training/db/create/', api_views.CreateDBSessionAPIView.as_view(), name='create-db-session'),
    path('training/member-update/training/', api_views.BookingUpdateMemberAPIView.as_view(), name='member-booking-update'),

    #gym and membership APIs
    path('gym/create-membership/', api_views.CreateMembershipAPIView.as_view(), name='create-membership'),





     # NON AUTHTICATED 
    path('members/list/', api_views.GetMembersAPIView.as_view(), name='member-list'),
    path('trainers/list/', api_views.GetTrainersListView.as_view(), name='trainer-list'),
    path('trainer/detail/<user_id>/', api_views.GetTrainerDetailView.as_view(), name='trainer-details'),
    path('gym/list/', api_views.GetGymsListView.as_view(), name='gym-list'),
    


]