from django.urls import path
from .views import (CartView, OrderListCreate, FarmerOrderList,
                    UpdateOrderStatus, CreateRazorpayOrderView, VerifyPaymentView)

urlpatterns = [
    path('cart/', CartView.as_view(), name='cart'),
    path('', OrderListCreate.as_view(), name='orders'),
    path('farmer/', FarmerOrderList.as_view(), name='farmer-orders'),
    path('<int:pk>/status/', UpdateOrderStatus.as_view(), name='update-status'),
    # Payment routes
    path('payment/create/', CreateRazorpayOrderView.as_view(), name='create-payment'),
    path('payment/verify/', VerifyPaymentView.as_view(), name='verify-payment'),
]