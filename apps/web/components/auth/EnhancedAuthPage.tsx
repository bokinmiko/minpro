"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  UserCheck,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  Shield,
  Gift,
  Users,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface LoginFormProps {
  onSwitchToRegister: () => void;
  onForgotPassword: () => void;
}

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

interface ForgotPasswordFormProps {
  onBack: () => void;
}

interface UserRegistrationData {
  name: string;
  email: string;
  password: string;
  role: string;
  referredBy?: string;
}

/** ---------------------------
 *  Enhanced Login Component
 *  --------------------------*/
export const EnhancedLoginForm = ({
  onSwitchToRegister,
  onForgotPassword,
}: LoginFormProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      router.push("/"); // Redirect to home after successful login
    } catch (err: unknown) {
      setError((err as Error)?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream via-mint-tint/20 to-sky-tint/20 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="card p-8 shadow-xl backdrop-blur-sm bg-white/95 border border-white/20">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="mx-auto mb-6">
              <img 
                src="/logoenjoyor.png" 
                alt="Enjoyor Logo" 
                className="h-16 w-auto mx-auto transform hover:scale-105 transition-transform duration-300"
              />
            </div>
            <h2 className="hero-title text-3xl mb-3 bg-gradient-to-r from-blue-500 to-green-500 bg-clip-text text-transparent">Welcome back</h2>
            <p className="text-muted text-lg">Sign in to discover amazing events</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-rose-tint border border-rose rounded-xl flex items-center animate-in slide-in-from-top-2 duration-300">
              <AlertCircle className="w-5 h-5 text-rose mr-3 flex-shrink-0" />
              <span className="text-ink text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-ink">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted w-5 h-5 group-focus-within:text-blue-500 transition-colors" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 hover:bg-white/70"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-ink">Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted w-5 h-5 group-focus-within:text-blue-500 transition-colors" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-4 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 hover:bg-white/70"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted hover:text-blue-500 transition-colors p-1 rounded-md hover:bg-blue-500/10"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center cursor-pointer group">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-blue-500 focus:ring-blue-500 border-gray-300 rounded transition-colors"
                />
                <span className="ml-3 text-sm text-muted group-hover:text-ink transition-colors">Remember me</span>
              </label>

              <button
                type="button"
                onClick={onForgotPassword}
                className="text-sm text-blue-500 hover:text-green-500 transition-colors font-medium hover:underline"
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-6 bg-gradient-to-r from-blue-500 to-green-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-green-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Signing in...
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  Sign in
                  <ArrowRight className="w-5 h-5" />
                </div>
              )}
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-8 text-center">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white/95 text-muted">New to Enjoyor?</span>
              </div>
            </div>
            <div className="mt-4">
              <button
                onClick={onSwitchToRegister}
                className="font-medium text-blue-500 hover:text-green-500 transition-colors hover:underline"
              >
                Create your account →
              </button>
            </div>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="mt-8 text-center">
          <div className="grid grid-cols-2 gap-6 text-sm text-muted">
            <div className="flex items-center justify-center gap-2 p-3 bg-white/40 rounded-lg backdrop-blur-sm">
              <Shield className="w-4 h-4 text-blue-500" />
              <span>Secure & Encrypted</span>
            </div>
            <div className="flex items-center justify-center gap-2 p-3 bg-white/40 rounded-lg backdrop-blur-sm">
              <Users className="w-4 h-4 text-green-500" />
              <span>10k+ Happy Users</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/** ------------------------------
 *  Enhanced Register Component
 *  -----------------------------*/
export const EnhancedRegisterForm = ({
  onSwitchToLogin,
}: RegisterFormProps) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "CUSTOMER",
    referredBy: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    feedback: "",
  });

  const { register } = useAuth();
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "password") {
      checkPasswordStrength(value);
    }
  };

  const checkPasswordStrength = (password: string) => {
    let score = 0;
    const feedback: string[] = [];

    if (password.length >= 8) score++;
    else feedback.push("at least 8 characters");

    if (/[a-z]/.test(password)) score++;
    else feedback.push("lowercase letter");

    if (/[A-Z]/.test(password)) score++;
    else feedback.push("uppercase letter");

    if (/\d/.test(password)) score++;
    else feedback.push("number");

    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;
    else feedback.push("special character");

    setPasswordStrength({
      score,
      feedback:
        feedback.length > 0 ? `Add ${feedback.join(", ")}` : "Strong password!",
    });
  };

  const validateForm = () => {
    if (!formData.name.trim()) return "Full name is required";
    if (!formData.email.trim()) return "Email is required";
    if (!formData.email.includes("@")) return "Please enter a valid email";
    if (formData.password.length < 6)
      return "Password must be at least 6 characters";
    if (formData.password !== formData.confirmPassword)
      return "Passwords do not match";
    if (!agreedToTerms) return "Please agree to the terms and conditions";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      const userData: UserRegistrationData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
        ...(formData.referredBy && { referredBy: formData.referredBy.trim() }),
      };

      await register(userData);
      setSuccess("Account created successfully! Welcome to Enjoyor.");

      // Redirect after successful registration
      setTimeout(() => {
        router.push("/");
      }, 1500);
    } catch (err: unknown) {
      setError((err as Error)?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const getStrengthColor = () => {
    if (passwordStrength.score <= 2) return "bg-rose";
    if (passwordStrength.score <= 3) return "bg-banana";
    return "bg-green-500";
  };

  const getStrengthWidth = () => {
    return `${(passwordStrength.score / 5) * 100}%`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream via-mint-tint/20 to-sky-tint/20 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="card p-8 shadow-xl backdrop-blur-sm bg-white/95 border border-white/20">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="mx-auto mb-6">
              <img 
                src="/logoenjoyor.png" 
                alt="Enjoyor Logo" 
                className="h-16 w-auto mx-auto transform hover:scale-105 transition-transform duration-300"
              />
            </div>
            <h2 className="hero-title text-3xl mb-3 bg-gradient-to-r from-green-500 to-blue-500 bg-clip-text text-transparent">Join Enjoyor</h2>
            <p className="text-muted text-lg">
              Create your account and start exploring
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-rose-tint border border-rose rounded-xl flex items-center animate-in slide-in-from-top-2 duration-300">
              <AlertCircle className="w-5 h-5 text-rose mr-3 flex-shrink-0" />
              <span className="text-ink text-sm">{error}</span>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="mb-6 p-4 bg-green-500-tint border border-green-500 rounded-xl flex items-center animate-in slide-in-from-top-2 duration-300">
              <CheckCircle className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
              <span className="text-ink text-sm">{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-ink">Full Name</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted w-5 h-5 group-focus-within:text-green-500 transition-colors" />
                <input
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-4 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all duration-200 hover:bg-white/70"
                  placeholder="Enter your full name"
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-ink">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted w-5 h-5 group-focus-within:text-green-500 transition-colors" />
                <input
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-4 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all duration-200 hover:bg-white/70"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            {/* Role Selection */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-ink">I want to</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, role: "CUSTOMER" }))
                  }
                  className={`p-4 rounded-xl border-2 transition-all duration-200 transform hover:scale-[1.02] ${
                    formData.role === "CUSTOMER"
                      ? "bg-blue-500-tint border-blue-500 text-blue-500 shadow-lg shadow-sky/25"
                      : "border-gray-200 text-muted hover:border-blue-500 hover:bg-blue-500-tint/50 hover:text-blue-500"
                  }`}
                >
                  <User className="w-6 h-6 mx-auto mb-2" />
                  <div className="text-sm font-semibold">Attend Events</div>
                  <div className="text-xs mt-1 opacity-80">Join & enjoy</div>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, role: "ORGANIZER" }))
                  }
                  className={`p-4 rounded-xl border-2 transition-all duration-200 transform hover:scale-[1.02] ${
                    formData.role === "ORGANIZER"
                      ? "bg-green-500-tint border-green-500 text-green-500 shadow-lg shadow-mint/25"
                      : "border-gray-200 text-muted hover:border-green-500 hover:bg-green-500-tint/50 hover:text-green-500"
                  }`}
                >
                  <UserCheck className="w-6 h-6 mx-auto mb-2" />
                  <div className="text-sm font-semibold">Host Events</div>
                  <div className="text-xs mt-1 opacity-80">Create & manage</div>
                </button>
              </div>
            </div>

            {/* Password Field */}
            <div className="booking-field">
              <label className="booking-label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted w-5 h-5" />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="booking-value w-full pl-10 pr-12 py-3 bg-transparent border-0 focus:outline-none"
                  placeholder="Create a strong password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted hover:text-ink transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {/* Password Strength Indicator */}
              {formData.password && (
                <div className="mt-2">
                  <div className="h-2 bg-line rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${getStrengthColor()}`}
                      style={{ width: getStrengthWidth() }}
                    ></div>
                  </div>
                  <p className="text-xs text-muted mt-1">
                    {passwordStrength.feedback}
                  </p>
                </div>
              )}
            </div>

            {/* Confirm Password Field */}
            <div className="booking-field">
              <label className="booking-label">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted w-5 h-5" />
                <input
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="booking-value w-full pl-10 pr-12 py-3 bg-transparent border-0 focus:outline-none"
                  placeholder="Confirm your password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted hover:text-ink transition-colors"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {/* Password Match Indicator */}
              {formData.confirmPassword && (
                <div className="mt-1 flex items-center gap-2">
                  {formData.password === formData.confirmPassword ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-xs text-green-500">Passwords match</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 text-rose" />
                      <span className="text-xs text-rose">
                        Passwords don't match
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Referral Code */}
            <div className="booking-field">
              <label className="booking-label">
                Referral Code <span className="text-muted">(Optional)</span>
              </label>
              <div className="relative">
                <Gift className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted w-5 h-5" />
                <input
                  name="referredBy"
                  type="text"
                  value={formData.referredBy}
                  onChange={handleChange}
                  className="booking-value w-full pl-10 pr-4 py-3 bg-transparent border-0 focus:outline-none"
                  placeholder="Enter referral code for bonus"
                />
              </div>
              {formData.referredBy && (
                <div className="mt-2 p-2 bg-banana-tint rounded flex items-center gap-2">
                  <Gift className="w-4 h-4 text-banana flex-shrink-0" />
                  <p className="text-xs text-ink">
                    You'll receive a welcome discount coupon!
                  </p>
                </div>
              )}
            </div>

            {/* Terms and Conditions */}
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="terms"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="h-4 w-4 mt-0.5 text-blue-500 focus:ring-blue-500 border-line rounded"
              />
              <label
                htmlFor="terms"
                className="text-sm text-muted cursor-pointer"
              >
                I agree to the{" "}
                <button
                  type="button"
                  className="text-blue-500 hover:text-green-500 category-highlight"
                >
                  Terms of Service
                </button>{" "}
                and{" "}
                <button
                  type="button"
                  className="text-blue-500 hover:text-green-500 category-highlight"
                >
                  Privacy Policy
                </button>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !agreedToTerms}
              className="w-full py-4 px-6 bg-gradient-to-r from-green-500 to-blue-500 text-white font-semibold rounded-xl hover:from-green-600 hover:to-blue-600 focus:outline-none focus:ring-2 focus:ring-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Creating account...
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  Create Account
                  <ArrowRight className="w-5 h-5" />
                </div>
              )}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-8 text-center">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white/95 text-muted">Already have an account?</span>
              </div>
            </div>
            <div className="mt-4">
              <button
                onClick={onSwitchToLogin}
                className="font-medium text-blue-500 hover:text-green-500 transition-colors hover:underline"
              >
                Sign in instead →
              </button>
            </div>
          </div>
        </div>

        {/* Benefits */}
        <div className="mt-8 text-center">
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="flex flex-col items-center gap-2 p-3 bg-white/40 rounded-lg backdrop-blur-sm">
              <Shield className="w-5 h-5 text-blue-500" />
              <span className="text-muted">Secure & Private</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-3 bg-white/40 rounded-lg backdrop-blur-sm">
              <Users className="w-5 h-5 text-green-500" />
              <span className="text-muted">Join Community</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-3 bg-white/40 rounded-lg backdrop-blur-sm">
              <Gift className="w-5 h-5 text-yellow-500" />
              <span className="text-muted">Exclusive Offers</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/** ----------------------------
 *  Forgot Password Component
 *  ---------------------------*/
export const ForgotPasswordForm = ({ onBack }: ForgotPasswordFormProps) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Placeholder for forgot password API call
      await new Promise((resolve) => setTimeout(resolve, 2000));
      setSuccess(true);
    } catch (err: unknown) {
      setError((err as Error)?.message || "Failed to send reset email");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-mint-50 flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full">
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 text-center border border-white/20">
            <div className="w-20 h-20 bg-gradient-to-br from-mint to-sky rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Check your email</h2>
            <p className="text-gray-600 text-lg mb-8 leading-relaxed">
              We've sent a password reset link to<br/>
              <span className="font-semibold text-blue-500">{email}</span>
            </p>
            <div className="space-y-4">
              <p className="text-sm text-gray-500">
                Didn't receive the email? Check your spam folder or try again
              </p>
              <button 
                onClick={onBack} 
                className="w-full bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 font-semibold py-4 rounded-xl hover:from-gray-200 hover:to-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition-all duration-200 transform hover:scale-[1.02]"
              >
                ← Back to Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-mint-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-white/20">
          <div className="text-center mb-8">
            <div className="mx-auto mb-6">
              <img 
                src="/logoenjoyor.png" 
                alt="Enjoyor Logo" 
                className="h-16 w-auto mx-auto transform hover:scale-105 transition-transform duration-300"
              />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Reset Password</h2>
            <p className="text-gray-600 text-lg">
              Enter your email to receive a password reset link
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start">
              <AlertCircle className="w-5 h-5 text-red-500 mr-3 mt-0.5 flex-shrink-0" />
              <span className="text-red-700 text-sm leading-relaxed">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 group-hover:text-blue-500 transition-colors" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/80 backdrop-blur-sm transition-all hover:bg-white hover:shadow-sm"
                  placeholder="Enter your email address"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                We'll send you a secure link to reset your password
              </p>
            </div>

            <div className="flex flex-col space-y-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-sky to-mint text-white font-semibold py-4 rounded-xl hover:from-sky-600 hover:to-mint-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-3"></div>
                    Sending Reset Link...
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    Send Reset Link
                    <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={onBack}
                  className="text-sm text-gray-600 hover:text-blue-500 hover:underline transition-colors"
                >
                  ← Back to Login
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

/** -----------------------
 *  Main Auth Container
 *  ----------------------*/
type View = "login" | "register" | "forgot";

export default function EnhancedAuthPage() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // get view from URL (?view=login|register|forgot), default to 'login'
  const urlView = (searchParams.get("view") as View) ?? "login";
  const safeUrlView: View = ["login", "register", "forgot"].includes(urlView)
    ? (urlView as View)
    : "login";

  const [currentView, setCurrentView] = useState<View>(safeUrlView);

  // sync with URL changes (back/forward)
  useEffect(() => {
    const v = (searchParams.get("view") as View) ?? "login";
    if (["login", "register", "forgot"].includes(v) && v !== currentView) {
      setCurrentView(v);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // helper to update both state and URL
  const setView = (v: View) => {
    const params = new URLSearchParams(searchParams.toString());
    if (v === "login") params.delete("view");
    else params.set("view", v);

    const next = params.toString();
    router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
    setCurrentView(v);
  };

  // If already logged in, show quick redirect card
  if (user) {
    return (
      <div className="min-h-screen bg-cream hero-bg flex items-center justify-center">
        <div className="card p-8 text-center max-w-md">
          <div className="w-16 h-16 bg-gradient-to-br from-mint to-sky rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Welcome back!</h2>
          <p className="text-muted mb-6">
            You are already signed in as {user.name}.
          </p>
          <button onClick={() => router.push("/")} className="btn btn-primary">
            Go to Home
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {currentView === "login" && (
        <EnhancedLoginForm
          onSwitchToRegister={() => setView("register")}
          onForgotPassword={() => setView("forgot")}
        />
      )}
      {currentView === "register" && (
        <EnhancedRegisterForm onSwitchToLogin={() => setView("login")} />
      )}
      {currentView === "forgot" && (
        <ForgotPasswordForm onBack={() => setView("login")} />
      )}
    </>
  );
}
