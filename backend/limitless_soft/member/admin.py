from django.contrib import admin
from .models import Profile, Member, PasswordChange






class MemberAdmin(admin.ModelAdmin):
    list_display = ['member_id', 'full_name', 'training_count', 'client_level', 'date', 'fav_gym', ]
    search_fields = ['email', 'member_id', 'client_level']
    ordering = ['member_id']

class PasswordChangeAdmin(admin.ModelAdmin):
    list_display = ['user', 'link', 'used']
    list_editable = ['used']



admin.site.register(Profile)
admin.site.register(Member, MemberAdmin)
admin.site.register(PasswordChange, PasswordChangeAdmin)