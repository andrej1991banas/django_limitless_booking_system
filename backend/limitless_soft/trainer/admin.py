from django.contrib import admin
from .models import TrainingType, Trainer, TrainerProfile

class TrainingTypeAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'duration']
    serach_fields = ['name']


class TrainerProfileInline(admin.TabularInline):
    model = TrainerProfile
    extra = 0


class TrainerAdmin(admin.ModelAdmin):
    inlines = [TrainerProfileInline]
    list_display = ['trainer_id', 'full_name', 'level','session_count']
    serach_fields = ['full_name', 'session_count', 'level']


class TrainerProfileAdmin(admin.ModelAdmin):
    list_display = ['id', 'location']




admin.site.register(TrainingType, TrainingTypeAdmin)
admin.site.register(Trainer, TrainerAdmin)
