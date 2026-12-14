import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { X, CreditCard, Lock, CheckCircle, AlertCircle, Tag, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import paymentService from '../services/paymentService';
import liveSessionService from '../services/liveSessionService';
import apiService from '../services/api';

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const PaymentForm = ({ course, onSuccess, onClose }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState('');
  const [paymentId, setPaymentId] = useState('');
  const [paymentIntentCreated, setPaymentIntentCreated] = useState(false);
  const [creatingPaymentIntent, setCreatingPaymentIntent] = useState(false);

  // Promo code state
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [validatingPromo, setValidatingPromo] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [finalAmount, setFinalAmount] = useState(course.price);
  const [discountAmount, setDiscountAmount] = useState(0);

  // User information state
  const [userInfo, setUserInfo] = useState({
    fullName: '',
    country: '',
    address: '',
    city: '',
    postalCode: ''
  });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    // Only create payment intent if discount is not 100%
    if (course && !paymentIntentCreated && !creatingPaymentIntent && finalAmount > 0) {
      createPaymentIntent();
    }
  }, [course, paymentIntentCreated, creatingPaymentIntent, finalAmount]);

  // Handle user info input changes
  const handleUserInfoChange = (field, value) => {
    setUserInfo(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // Validate user information
  const validateUserInfo = () => {
    const errors = {};

    if (!userInfo.fullName.trim()) {
      errors.fullName = 'Full name is required';
    }

    if (!userInfo.country.trim()) {
      errors.country = 'Country is required';
    }

    if (!userInfo.address.trim()) {
      errors.address = 'Address is required';
    }

    if (!userInfo.city.trim()) {
      errors.city = 'City is required';
    }

    if (!userInfo.postalCode.trim()) {
      errors.postalCode = 'Postal code is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) {
      setPromoError('Please enter a promo code');
      return;
    }

    setValidatingPromo(true);
    setPromoError('');

    try {
      const response = await apiService.post('/promo-codes/validate', {
        code: promoCode,
        purchaseAmount: course.price
      });

      if (response.success) {
        setAppliedPromo(response.data);
        setFinalAmount(response.data.finalAmount);
        setDiscountAmount(response.data.discount);
        toast.success(`Promo code applied! You saved €${response.data.discount}`);

        // If 100% discount, reset payment intent states
        if (response.data.finalAmount === 0) {
          setPaymentIntentCreated(false);
          setClientSecret('');
          setPaymentId('');
        }
      }
    } catch (error) {
      setPromoError(error.response?.message || error.message || 'Invalid promo code');
      toast.error(error.response?.message || 'Invalid promo code');
    } finally {
      setValidatingPromo(false);
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoCode('');
    setPromoError('');
    setFinalAmount(course.price);
    setDiscountAmount(0);
    setPaymentIntentCreated(false);
    setClientSecret('');
    setPaymentId('');
    toast.info('Promo code removed');
  };

  const createPaymentIntent = async () => {
    if (creatingPaymentIntent || paymentIntentCreated) {
      console.log('Payment intent already being created or created');
      return;
    }

    // Skip payment intent creation if 100% discount
    if (finalAmount === 0) {
      console.log('Skipping payment intent creation - 100% discount applied');
      return;
    }

    setCreatingPaymentIntent(true);

    try {
      const user = JSON.parse(localStorage.getItem('user'));
      if (!user) {
        toast.error('Please login to purchase course');
        onClose();
        return;
      }

      // Debug logging
      console.log('Creating payment intent with:', {
        courseId: course._id,
        userId: user.id || user._id,
        course: course,
        user: user
      });

      if (!course._id) {
        toast.error('Course ID is missing');
        onClose();
        return;
      }

      const userId = user.id || user._id;
      if (!userId) {
        toast.error('User ID is missing');
        onClose();
        return;
      }

      // Check if it's a live session or course
      const isLiveSession = course && course.startDate; // Live sessions have startDate, courses don't

      let response;
      if (isLiveSession) {
        response = await liveSessionService.createPaymentIntent(
          course._id,
          userId,
          appliedPromo?.code
        );
      } else {
        response = await paymentService.createPaymentIntent(
          course._id,
          userId,
          appliedPromo?.code
        );
      }

      if (response.success) {
        setClientSecret(response.data.clientSecret);
        setPaymentId(response.data.paymentId);
        setPaymentIntentCreated(true);
        console.log('Payment intent created successfully:', response.data.paymentId);
      }
    } catch (error) {
      console.error('Payment intent creation error:', error);
      toast.error(error.message);
      onClose();
    } finally {
      setCreatingPaymentIntent(false);
    }
  };

  const handleFreeEnrollment = async () => {
    // Validate user information first
    if (!validateUserInfo()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const isLiveSession = course && course.startDate;

      // Call backend to enroll user for free (100% discount)
      const response = await apiService.post('/enrollments/free-enrollment', {
        courseId: course._id,
        userId: user.id || user._id,
        promoCode: appliedPromo?.code,
        isLiveSession
      });

      if (response.success) {
        const successMessage = isLiveSession
          ? 'Enrollment successful! You are now enrolled in the live session.'
          : 'Enrollment successful! You are now enrolled in the course.';
        toast.success(successMessage);
        onSuccess(response.data);
      } else {
        toast.error('Enrollment failed. Please try again.');
      }
    } catch (error) {
      console.error('Free enrollment error:', error);
      toast.error(error.message || 'Enrollment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    // If 100% discount, use free enrollment
    if (finalAmount === 0) {
      handleFreeEnrollment();
      return;
    }

    // Validate user information first
    if (!validateUserInfo()) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!stripe || !elements) {
      console.log('Stripe or elements not ready');
      return;
    }

    if (!clientSecret) {
      console.log('No client secret available');
      toast.error('Payment not ready. Please wait...');
      return;
    }

    setLoading(true);

    try {
      const cardElement = elements.getElement(CardElement);
      console.log('Confirming payment with client secret:', clientSecret.substring(0, 20) + '...');

      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: userInfo.fullName,
            address: {
              line1: userInfo.address,
              city: userInfo.city,
              postal_code: userInfo.postalCode,
              country: userInfo.country,
            },
          },
        }
      });

      if (error) {
        console.error('Stripe payment error:', error);
        toast.error(`Payment failed: ${error.message}`);
      } else if (paymentIntent.status === 'succeeded') {
        console.log('Stripe payment succeeded, confirming with backend...');
        // Confirm payment on backend
        try {
          const confirmResponse = await paymentService.confirmPayment(paymentIntent.id);
          if (confirmResponse.success) {
            const isLiveSession = course && course.startDate;
            const successMessage = isLiveSession
              ? 'Payment successful! You are now enrolled in the live session.'
              : 'Payment successful! You are now enrolled in the course.';
            toast.success(successMessage);
            onSuccess(confirmResponse.data);
          } else {
            toast.error('Payment confirmation failed. Please contact support.');
          }
        } catch (confirmError) {
          console.error('Backend confirmation error:', confirmError);
          toast.error('Payment confirmation failed. Please contact support.');
        }
      } else {
        console.log('Payment status:', paymentIntent.status);
        toast.info('Payment is being processed. Please wait...');
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4',
        },
      },
      invalid: {
        color: '#9e2146',
      },
    },
  };

  // Show loading state while creating payment intent
  if (creatingPaymentIntent) {
    return (
      <div className="space-y-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-2">Course Details</h3>
          <div className="flex justify-between items-center">
            <div>
              <p className="font-medium">{course.title}</p>
              <p className="text-sm text-gray-600">by {course.instructor}</p>
            </div>
            <p className="text-2xl font-bold text-[#D5AF72]">£ {course.price}</p>
          </div>
        </div>
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D5AF72] mx-auto mb-4"></div>
          <p className="text-gray-600">Preparing payment...</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="font-semibold text-gray-900 mb-2">Course Details</h3>
        <div className="flex justify-between items-center">
          <div>
            <p className="font-medium">{course.title}</p>
            <p className="text-sm text-gray-600">by {course.instructor}</p>
          </div>
          <div className="text-right">
            {appliedPromo ? (
              <div>
                <p className="text-sm text-gray-500 line-through">€{course.price}</p>
                <p className="text-2xl font-bold text-green-600">€{finalAmount}</p>
                <p className="text-xs text-green-600">Save €{discountAmount}</p>
              </div>
            ) : (
              <p className="text-2xl font-bold text-[#D5AF72]">€{course.price}</p>
            )}
          </div>
        </div>
      </div>

      {/* Promo Code Section */}
      <div className="space-y-3">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Tag className="w-5 h-5 text-[#D5AF72]" />
          Discount Code
        </h3>

        {!appliedPromo ? (
          <div className="flex gap-2">
            <div className="flex-1">
              <input
                type="text"
                value={promoCode}
                onChange={(e) => {
                  setPromoCode(e.target.value.toUpperCase());
                  setPromoError('');
                }}
                placeholder="Enter promo code"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D5AF72] focus:border-transparent ${promoError ? 'border-red-500' : 'border-gray-300'
                  }`}
                disabled={validatingPromo}
              />
              {promoError && (
                <p className="text-sm text-red-500 mt-1">{promoError}</p>
              )}
            </div>
            <button
              type="button"
              onClick={handleApplyPromo}
              disabled={validatingPromo || !promoCode.trim()}
              className="px-4 py-2 bg-[#D5AF72] text-[#0C2340] rounded-lg font-medium hover:bg-[#c9a366] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {validatingPromo ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Applying...</span>
                </>
              ) : (
                'Apply'
              )}
            </button>
          </div>
        ) : (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div>
                  <p className="font-medium text-green-900">{appliedPromo.code}</p>
                  <p className="text-sm text-green-700">{appliedPromo.description}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRemovePromo}
                className="text-sm text-red-600 hover:text-red-700 font-medium"
              >
                Remove
              </button>
            </div>
            <div className="mt-2 pt-2 border-t border-green-200 text-sm">
              <div className="flex justify-between text-green-800">
                <span>Original Price:</span>
                <span>€{appliedPromo.originalAmount}</span>
              </div>
              <div className="flex justify-between text-green-800 font-medium">
                <span>Discount ({appliedPromo.discountType === 'percentage' ? `${appliedPromo.discountValue}%` : `€${appliedPromo.discountValue}`}):</span>
                <span>-€{appliedPromo.discount}</span>
              </div>
              <div className="flex justify-between text-green-900 font-bold text-base mt-1 pt-1 border-t border-green-200">
                <span>Final Amount:</span>
                <span>€{appliedPromo.finalAmount}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* User Information Section */}
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-900">Billing Information</h3>

        {/* Full Name */}
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={userInfo.fullName}
            onChange={(e) => handleUserInfoChange('fullName', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D5AF72] focus:border-transparent ${formErrors.fullName ? 'border-red-500' : 'border-gray-300'
              }`}
            placeholder="Enter your full name"
          />
          {formErrors.fullName && (
            <p className="text-sm text-red-500">{formErrors.fullName}</p>
          )}
        </div>

        {/* Country */}
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            Country <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={userInfo.country}
            onChange={(e) => handleUserInfoChange('country', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D5AF72] focus:border-transparent ${formErrors.country ? 'border-red-500' : 'border-gray-300'
              }`}
            placeholder="Enter your country"
          />
          {formErrors.country && (
            <p className="text-sm text-red-500">{formErrors.country}</p>
          )}
        </div>

        {/* Address */}
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            Address <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={userInfo.address}
            onChange={(e) => handleUserInfoChange('address', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D5AF72] focus:border-transparent ${formErrors.address ? 'border-red-500' : 'border-gray-300'
              }`}
            placeholder="Enter your address"
          />
          {formErrors.address && (
            <p className="text-sm text-red-500">{formErrors.address}</p>
          )}
        </div>

        {/* City and Postal Code Row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              City <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={userInfo.city}
              onChange={(e) => handleUserInfoChange('city', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D5AF72] focus:border-transparent ${formErrors.city ? 'border-red-500' : 'border-gray-300'
                }`}
              placeholder="City"
            />
            {formErrors.city && (
              <p className="text-sm text-red-500">{formErrors.city}</p>
            )}
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              Postal Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={userInfo.postalCode}
              onChange={(e) => handleUserInfoChange('postalCode', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D5AF72] focus:border-transparent ${formErrors.postalCode ? 'border-red-500' : 'border-gray-300'
                }`}
              placeholder="Postal Code"
            />
            {formErrors.postalCode && (
              <p className="text-sm text-red-500">{formErrors.postalCode}</p>
            )}
          </div>
        </div>
      </div>

      {/* Only show card information if not 100% discount */}
      {finalAmount > 0 && (
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Card Information
          </label>
          <div className="border border-gray-300 rounded-lg p-3">
            <CardElement options={cardElementOptions} />
          </div>
        </div>
      )}

      <div className="flex items-center space-x-2 text-sm text-gray-600">
        <Lock className="w-4 h-4" />
        <span>Your payment information is secure and encrypted</span>
      </div>

      <div className="flex space-x-3">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={(finalAmount > 0 && !stripe) || loading}
          className="flex-1 bg-[#D5AF72] text-[#0C2340] px-4 py-2 rounded-lg font-semibold hover:bg-[#0C2340] hover:text-[#F8F8F4] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Processing...</span>
            </>
          ) : finalAmount === 0 ? (
            <>
              <CheckCircle className="w-4 h-4" />
              <span>Enroll for Free</span>
            </>
          ) : (
            <>
              <CreditCard className="w-4 h-4" />
              <span>Pay €{finalAmount}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};

const PaymentModal = ({ isOpen, onClose, course, onSuccess }) => {
  if (!isOpen || !course) return null;

  // Check if Stripe API key is configured
  const stripeApiKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

  if (!stripeApiKey || stripeApiKey.includes('your_stripe_publishable_key')) {
    return (
      <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Payment Configuration Error</h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="text-center space-y-4">
              <AlertCircle className="w-16 h-16 text-red-500 mx-auto" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Stripe API Key Not Configured
                </h3>
                <p className="text-gray-600 mb-4">
                  The payment system is not properly configured. Please contact the administrator to set up Stripe payment processing.
                </p>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-left">
                  <h4 className="font-medium text-yellow-800 mb-2">To fix this issue:</h4>
                  <ol className="text-sm text-yellow-700 space-y-1 list-decimal list-inside">
                    <li>Create a <code className="bg-yellow-100 px-1 rounded">.env</code> file in the project root</li>
                    <li>Add your Stripe publishable key: <code className="bg-yellow-100 px-1 rounded">VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...</code></li>
                    <li>Restart the development server</li>
                  </ol>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-full bg-gray-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-600 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">Complete Purchase</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <Elements stripe={stripePromise} key={course._id}>
            <PaymentForm
              course={course}
              onSuccess={onSuccess}
              onClose={onClose}
            />
          </Elements>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
