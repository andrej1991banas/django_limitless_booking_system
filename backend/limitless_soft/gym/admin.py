from django.contrib import admin
from .models import Gym, GymProfile, Membership, Membership_count, Coupon, Event, Product



class MembershipInline(admin.TabularInline):
    model = Membership
    extra = 0



class CouponInline(admin.TabularInline):
    model = Coupon
    extra = 0


class EventInline(admin.TabularInline):
    model = Event
    extra = 0

class GymAdmin(admin.ModelAdmin):
    list_display = ['gym_id', 'date', 'location','ico']
    list_filter = ['date']
    list_search = ['owner']
    inlines = [ CouponInline, EventInline,]


class GymProfileAdmin(admin.ModelAdmin):
    list_display = ['id','facility', 'gym_name', 'established']
    list_filter = ['gym_name']
    list_search = ['gym_name']
    inlines = [MembershipInline]

class MembershipAdmin(admin.ModelAdmin):
    list_display = ['membership_id', 'owner', 'name','end_date', 'valid_in','active', 'remaining_sessions']
    list_filter = ['owner', 'end_date', 'valid_in']
    list_search = ['owner', 'end_date', 'valid_in']


# class MembershipCountAdmin(admin.ModelAdmin):
#     list_display = ['membership_id', 'name','end_date','membership_count', 'valid_in']
#     list_filter = ['owner', 'membership_count', 'valid_in']
#     list_search = ['owner', 'membership_count', 'valid_in']


class CouponAdmin(admin.ModelAdmin):
    list_display = [ 'creator', 'code', 'discount', 'active', 'date']
    list_editable =['active','discount']
    list_filter = ['date', 'discount', 'used_by']
    list_search = ['code']



class EventAdmin(admin.ModelAdmin):
    list_display = [ 'creator', 'name', 'location', 'date', 'active']
    list_editable =['active']
    list_filter = ['creator', 'date', 'location']
    list_search = ['code']



admin.site.register (Gym,GymAdmin)
admin.site.register (GymProfile,GymProfileAdmin)
admin.site.register (Membership,MembershipAdmin)
# admin.site.register (Membership_count, MembershipCountAdmin)
admin.site.register (Coupon,CouponAdmin)
admin.site.register (Event,EventAdmin)

# admin.site.register (Product)



