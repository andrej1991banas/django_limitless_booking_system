from django.contrib import admin
from .models import TrainingSession, TrainingBlock, ExerciseCategory, ExerciseFocus, Exercise, Course, TrainingPlan, TrainingDB




class TrainingSessionAdmin(admin.ModelAdmin):
    list_display = ['id', 'start_time', 'end_time', 'day_of_the_week', 'type', 'owner']
    ordering = ['day_of_the_week']


class TrainingBlockAdmin(admin.ModelAdmin):
    list_display = ['training_block_id', 'date', 'show']
    ordering = ['date']



class ExerciseAdmin(admin.ModelAdmin):
    list_display = ['name', 'get_categories', 'video_link']
    list_display_links = ['name']  
    list_editable = ['video_link'] 
    search_fields = ['name', 'category__name']


     # Custom method to display Many-to-Many field
    def get_categories(self, obj):
        return ", ".join([category.name for category in obj.category.all()])

    get_categories.short_description = "Categories"




class ExerciseCategoryAdmin(admin.ModelAdmin):
    list_display = ['name']
    ordering = ['name']

class ExerciseFocusAdmin(admin.ModelAdmin):
    list_display = ['focus']
    ordering = ['focus']


class CourseAdmin(admin.ModelAdmin):
    list_dispaly = ['owner', 'locaiton', 'gym', 'date']



class TrainingPlanAdmin(admin.ModelAdmin):
    pass



class TrainingDBAdmin(admin.ModelAdmin):
    list_display = ['trainingdb_oid','training', 'date','trainer', 'attendance']
    list_editable = [ 'attendance']





admin.site.register(TrainingBlock,TrainingBlockAdmin )
admin.site.register(TrainingSession,TrainingSessionAdmin )
admin.site.register(Exercise,ExerciseAdmin )
admin.site.register(ExerciseCategory,ExerciseCategoryAdmin )
admin.site.register(ExerciseFocus,ExerciseFocusAdmin )
admin.site.register(Course,CourseAdmin )
admin.site.register(TrainingDB,TrainingDBAdmin )
admin.site.register(TrainingPlan,TrainingPlanAdmin )