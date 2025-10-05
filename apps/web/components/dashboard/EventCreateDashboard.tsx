"use client";
import React, { useState } from "react";
import {
  Calendar,
  MapPin,
  Users,
  Clock,
  Image as ImageIcon,
  Tag,
  Plus,
  X,
  Save,
  Eye,
  Banknote,
} from "lucide-react";
import { eventAPI } from "@/lib/api";

interface Voucher {
  id: number;
  code: string;
  discount: string; // stored as string in the form
  discountType: "PERCENTAGE" | "FIXED";
  maxUses: string;
  startDate: string;
  endDate: string;
}
type VoucherInput = Omit<Voucher, "id">;

interface EventFormData {
  name: string;
  description: string;
  category: string;
  location: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  totalSeats: string;
  price: string;
  imageUrl: string;
  imageFile: File | null;
  isPreview: boolean;
}

interface EventPreviewProps {
  formData: EventFormData;
  vouchers: Voucher[];
  onBack: () => void;
}

const formatIDR = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);

const EventCreateDashboard: React.FC = () => {
  const [formData, setFormData] = useState<EventFormData>({
    name: "",
    description: "",
    category: "",
    location: "",
    startDate: "",
    endDate: "",
    startTime: "",
    endTime: "",
    totalSeats: "",
    price: "",
    imageUrl: "",
    imageFile: null,
    isPreview: false,
  });

  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [currentVoucher, setCurrentVoucher] = useState<VoucherInput>({
    code: "",
    discount: "",
    discountType: "PERCENTAGE",
    maxUses: "",
    startDate: "",
    endDate: "",
  });

  const categories = [
    "Technology",
    "Music",
    "Food & Drink",
    "Sports",
    "Art & Culture",
    "Business",
    "Health & Wellness",
    "Education",
    "Entertainment",
    "Community",
  ];

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    
    // Real-time validation for dates
    if (name === 'startDate' || name === 'endDate') {
      const { currentDate } = getCurrentDateTime();
      
      if (name === 'startDate' && value < currentDate) {
        alert('Start date cannot be in the past');
        return;
      }
      
      if (name === 'endDate' && formData.startDate && value < formData.startDate) {
        alert('End date cannot be before start date');
        return;
      }
    }
    
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check if file is image
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }

      setFormData((prev) => ({ 
        ...prev, 
        imageFile: file,
        imageUrl: URL.createObjectURL(file)
      }));
    }
  };

  const removeImage = () => {
    setFormData((prev) => ({ 
      ...prev, 
      imageFile: null,
      imageUrl: ""
    }));
  };

  // Get current date and time for validation
  const getCurrentDateTime = () => {
    const now = new Date();
    const currentDate = now.toISOString().split('T')[0];
    const currentTime = now.toTimeString().slice(0, 5);
    return { currentDate, currentTime };
  };

  const validateDateTime = () => {
    const { currentDate, currentTime } = getCurrentDateTime();
    
    // Check if start date is in the past
    if (formData.startDate < currentDate) {
      return { isValid: false, message: "Start date cannot be in the past" };
    }
    
    // Check if start date is today but time is in the past
    if (formData.startDate === currentDate && formData.startTime < currentTime) {
      return { isValid: false, message: "Start time cannot be in the past for today's date" };
    }
    
    // Check if end date is before start date
    if (formData.endDate < formData.startDate) {
      return { isValid: false, message: "End date cannot be before start date" };
    }
    
    // Check if end date is same as start date but end time is before start time
    if (formData.endDate === formData.startDate && formData.endTime <= formData.startTime) {
      return { isValid: false, message: "End time must be after start time for the same date" };
    }
    
    return { isValid: true, message: "" };
  };

  const handleVoucherChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setCurrentVoucher((prev) => ({ ...prev, [name]: value }));
  };

  const addVoucher = () => {
    // Validate voucher fields
    if (!currentVoucher.code.trim()) {
      alert("Voucher code is required");
      return;
    }
    
    if (!currentVoucher.discount || parseInt(currentVoucher.discount) <= 0) {
      alert("Voucher discount must be greater than 0");
      return;
    }
    
    if (currentVoucher.discountType === "PERCENTAGE" && parseInt(currentVoucher.discount) > 100) {
      alert("Percentage discount cannot be more than 100%");
      return;
    }
    
    if (!currentVoucher.maxUses || parseInt(currentVoucher.maxUses) <= 0) {
      alert("Max uses must be greater than 0");
      return;
    }
    
    if (!currentVoucher.startDate || !currentVoucher.endDate) {
      alert("Start and end dates are required");
      return;
    }
    
    if (new Date(currentVoucher.startDate) >= new Date(currentVoucher.endDate)) {
      alert("End date must be after start date");
      return;
    }
    
    // Note: Voucher dates can be flexible - allow past, present, or future dates
    
    // Check for duplicate codes
    const existingCodes = vouchers.map(v => v.code.trim().toUpperCase());
    if (existingCodes.includes(currentVoucher.code.trim().toUpperCase())) {
      alert("Voucher code already exists");
      return;
    }

    setVouchers((prev) => [...prev, { ...currentVoucher, id: Date.now() }]);
    setCurrentVoucher({
      code: "",
      discount: "",
      discountType: "PERCENTAGE",
      maxUses: "",
      startDate: "",
      endDate: "",
    });
  };

  const removeVoucher = (id: number) => {
    setVouchers((prev) => prev.filter((v) => v.id !== id));
  };

  const handleSubmit = async () => {
    try {
      // Validate required fields
      if (
        !formData.name ||
        !formData.description ||
        !formData.category ||
        !formData.location ||
        !formData.startDate ||
        !formData.endDate ||
        !formData.startTime ||
        !formData.endTime ||
        !formData.totalSeats ||
        formData.price === ""
      ) {
        alert("Please fill in all required fields");
        return;
      }

      // Validate date and time
      const dateTimeValidation = validateDateTime();
      if (!dateTimeValidation.isValid) {
        alert(dateTimeValidation.message);
        return;
      }

      // Validate vouchers if any
      if (vouchers.length > 0) {
        for (const voucher of vouchers) {
          if (!voucher.code.trim()) {
            alert("Voucher code cannot be empty");
            return;
          }
          if (!voucher.discount || parseInt(voucher.discount) <= 0) {
            alert("Voucher discount must be greater than 0");
            return;
          }
          if (voucher.discountType === "PERCENTAGE" && parseInt(voucher.discount) > 100) {
            alert("Percentage discount cannot be more than 100%");
            return;
          }
          if (!voucher.maxUses || parseInt(voucher.maxUses) <= 0) {
            alert("Voucher max uses must be greater than 0");
            return;
          }
          if (!voucher.startDate || !voucher.endDate) {
            alert("Voucher start and end dates are required");
            return;
          }
          if (new Date(voucher.startDate) >= new Date(voucher.endDate)) {
            alert("Voucher end date must be after start date");
            return;
          }
          // Note: Allow flexible voucher dates - can be past, present, or future
        }

        // Check for duplicate voucher codes
        const voucherCodes = vouchers.map(v => v.code.trim().toUpperCase());
        const uniqueCodes = new Set(voucherCodes);
        if (voucherCodes.length !== uniqueCodes.size) {
          alert("Voucher codes must be unique");
          return;
        }
      }

      const priceNum = Number(formData.price) || 0;
      const totalSeatsNum = Number(formData.totalSeats) || 0;

      let imageUrl: string | undefined = formData.imageUrl;

      // Upload image file if provided
      if (formData.imageFile) {
        const formDataImg = new FormData();
        formDataImg.append('image', formData.imageFile);
        
        try {
          // You'll need to create an image upload API endpoint
          const imageResponse = await fetch('/api/upload-image', {
            method: 'POST',
            body: formDataImg,
          });
          
          if (imageResponse.ok) {
            const imageData = await imageResponse.json();
            imageUrl = imageData.imageUrl;
          } else {
            throw new Error('Failed to upload image');
          }
        } catch (uploadError) {
          console.error('Image upload failed:', uploadError);
          alert('Image upload failed. Event will be created without image.');
          imageUrl = undefined;
        }
      }

      // Prepare vouchers data
      const vouchersData = vouchers.map((voucher) => ({
        code: voucher.code,
        discount: parseInt(voucher.discount),
        discountType: voucher.discountType,
        maxUses: parseInt(voucher.maxUses),
        startDate: `${voucher.startDate}T00:00:00.000Z`,
        endDate: `${voucher.endDate}T23:59:59.000Z`,
      }));

      const eventData = {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        location: formData.location,
        price: priceNum,
        totalSeats: totalSeatsNum,
        startDate: `${formData.startDate}T${formData.startTime}:00.000Z`,
        endDate: `${formData.endDate}T${formData.endTime}:00.000Z`,
        imageUrl: imageUrl || undefined,
        vouchers: vouchersData.length > 0 ? vouchersData : [],
      };

      // Import eventAPI at the top of the file
      const { eventAPI } = await import("@/lib/api");

      const response = await eventAPI.createEvent(eventData);

      alert("Event created successfully!");

      // Redirect to dashboard after 1 second
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 1000);
    } catch (error: any) {
      console.error("Error creating event:", error);
      alert("Error creating event: " + error.message);
    }
  };

  const togglePreview = () => {
    setFormData((prev) => ({ ...prev, isPreview: !prev.isPreview }));
  };

  if (formData.isPreview) {
    return (
      <EventPreview
        formData={formData}
        vouchers={vouchers}
        onBack={togglePreview}
      />
    );
  }

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gradient mb-2">
            Create Event
          </h1>
          <p className="text-muted">
            Bring your vision to life and connect with amazing people
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <div className="card p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Tag className="w-5 h-5" style={{ color: "var(--sky)" }} />
                Basic Information
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Event Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter your event name"
                    className="w-full px-4 py-3 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Description *
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe your event in detail..."
                    rows={4}
                    className="w-full px-4 py-3 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)] transition-all resize-none"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Category *
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)] transition-all"
                    >
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Location *
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        placeholder="Event location"
                        className="w-full pl-10 pr-4 py-3 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)] transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Cover Image
                  </label>
                  
                  {/* Image Upload Option */}
                  <div className="mb-4">
                    <div className="flex items-center justify-center w-full">
                      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <ImageIcon className="w-8 h-8 mb-2 text-gray-500" />
                          <p className="mb-2 text-sm text-gray-500">
                            <span className="font-semibold">Click to upload</span> or drag and drop
                          </p>
                          <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                        </div>
                        <input 
                          type="file" 
                          className="hidden" 
                          accept="image/*"
                          onChange={handleFileChange}
                        />
                      </label>
                    </div>
                    
                    {/* Image Preview */}
                    {formData.imageUrl && (
                      <div className="mt-4 relative">
                        <img 
                          src={formData.imageUrl} 
                          alt="Preview" 
                          className="w-full h-48 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={removeImage}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* OR divider */}
                  <div className="relative my-4">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">or use URL</span>
                    </div>
                  </div>

                  {/* URL Input Option */}
                  <div className="relative">
                    <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted w-5 h-5" />
                    <input
                      type="url"
                      name="imageUrl"
                      value={formData.imageFile ? '' : formData.imageUrl}
                      onChange={handleInputChange}
                      placeholder="https://example.com/image.jpg"
                      disabled={!!formData.imageFile}
                      className="w-full pl-10 pr-4 py-3 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)] transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Date & Time */}
            <div className="card p-6">
              <h2 className="text-xl font-semibold mb-2 flex items-center gap-2">
                <Calendar
                  className="w-5 h-5"
                  style={{ color: "var(--mint)" }}
                />
                Date & Time
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                📅 Events cannot be scheduled for past dates. End date must be after start date.
              </p>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    min={getCurrentDateTime().currentDate}
                    className="w-full px-4 py-3 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Start Time *
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted w-5 h-5" />
                    <input
                      type="time"
                      name="startTime"
                      value={formData.startTime}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-3 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    End Date *
                  </label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    min={formData.startDate || getCurrentDateTime().currentDate}
                    className="w-full px-4 py-3 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    End Time *
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted w-5 h-5" />
                    <input
                      type="time"
                      name="endTime"
                      value={formData.endTime}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-3 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)] transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Capacity & Pricing */}
            <div className="card p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" style={{ color: "var(--rose)" }} />
                Capacity & Pricing
              </h2>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Total Seats *
                  </label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-muted w-5 h-5" />
                    <input
                      type="number"
                      name="totalSeats"
                      value={formData.totalSeats}
                      onChange={handleInputChange}
                      placeholder="100"
                      min={1}
                      className="w-full pl-10 pr-4 py-3 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Price (IDR) *
                  </label>
                  <div className="relative">
                    <Banknote className="absolute left-3 top-1/2 -translate-y-1/2 text-muted w-5 h-5" />
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      placeholder="0 for free events"
                      min={0}
                      className="w-full pl-10 pr-4 py-3 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)] transition-all"
                    />
                  </div>
                  <p className="text-xs text-muted mt-1">
                    Enter 0 for free events
                  </p>
                </div>
              </div>
            </div>

            {/* Promotions */}
            <div className="card p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Tag className="w-5 h-5" style={{ color: "var(--banana)" }} />
                Promotional Vouchers{" "}
                <span className="text-sm font-normal text-muted">
                  (Optional)
                </span>
              </h2>

              {/* Add Voucher Form */}
              <div className="bg-mint-tint rounded-lg p-4 mb-4">
                <div className="grid md:grid-cols-2 gap-3 mb-3">
                  <input
                    type="text"
                    name="code"
                    value={currentVoucher.code}
                    onChange={handleVoucherChange}
                    placeholder="Voucher code (e.g., EARLY25)"
                    className="px-3 py-2 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)]"
                  />
                  <div className="flex gap-2">
                    <input
                      type="number"
                      name="discount"
                      value={currentVoucher.discount}
                      onChange={handleVoucherChange}
                      placeholder="25"
                      min={1}
                      className="flex-1 px-3 py-2 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)]"
                    />
                    <select
                      name="discountType"
                      value={currentVoucher.discountType}
                      onChange={handleVoucherChange}
                      className="px-3 py-2 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)]"
                    >
                      <option value="PERCENTAGE">%</option>
                      <option value="FIXED">IDR</option>
                    </select>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-3 mb-3">
                  <input
                    type="number"
                    name="maxUses"
                    value={currentVoucher.maxUses}
                    onChange={handleVoucherChange}
                    placeholder="Max uses"
                    min={1}
                    className="px-3 py-2 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)]"
                  />
                  <input
                    type="date"
                    name="startDate"
                    value={currentVoucher.startDate}
                    onChange={handleVoucherChange}
                    className="px-3 py-2 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)]"
                  />
                  <input
                    type="date"
                    name="endDate"
                    value={currentVoucher.endDate}
                    onChange={handleVoucherChange}
                    className="px-3 py-2 border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--sky)] focus:border-[var(--sky)]"
                  />
                </div>

                <button
                  onClick={addVoucher}
                  className="btn btn-primary text-sm"
                >
                  <Plus className="w-4 h-4" />
                  Add Voucher
                </button>
              </div>

              {/* Voucher List */}
              {vouchers.length > 0 && (
                <div className="space-y-2">
                  {vouchers.map((voucher) => (
                    <div
                      key={voucher.id}
                      className="flex items-center justify-between p-3 bg-sky-tint rounded-lg"
                    >
                      <div>
                        <span className="font-medium">{voucher.code}</span>
                        <span className="text-muted ml-2">
                          {voucher.discount}
                          {voucher.discountType === "PERCENTAGE"
                            ? "%"
                            : " IDR"}{" "}
                          off
                        </span>
                        {voucher.maxUses && (
                          <span className="text-muted ml-2">
                            • Max {voucher.maxUses} uses
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => removeVoucher(voucher.id)}
                        className="p-1 rounded hover-lift"
                        style={{ color: "var(--rose)" }}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="font-semibold mb-4">Event Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Category:</span>
                  <span>{formData.category || "Not selected"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Price:</span>
                  <span>
                    {formData.price
                      ? formatIDR(Number(formData.price) || 0)
                      : "Free"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Capacity:</span>
                  <span>{formData.totalSeats || "0"} seats</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Vouchers:</span>
                  <span>{vouchers.length}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button onClick={togglePreview} className="w-full btn btn-ghost">
                <Eye className="w-4 h-4" />
                Preview Event
              </button>

              <button
                onClick={handleSubmit}
                disabled={
                  !formData.name || !formData.description || !formData.category
                }
                className="w-full btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-4 h-4" />
                Create Event
              </button>
            </div>

            <div className="text-xs text-muted">
              <p className="mb-2">Tips for success:</p>
              <ul className="space-y-1">
                <li>• Use high-quality cover images</li>
                <li>• Write detailed descriptions</li>
                <li>• Set reasonable pricing</li>
                <li>• Create attractive voucher codes</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const EventPreview: React.FC<EventPreviewProps> = ({
  formData,
  vouchers,
  onBack,
}) => {
  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gradient">Event Preview</h1>
          <button onClick={onBack} className="btn btn-ghost">
            Back to Edit
          </button>
        </div>

        <div className="card overflow-hidden">
          {formData.imageUrl && (
            <div className="h-64 bg-gradient-to-r from-[var(--mint)] to-[var(--sky)]">
              <img
                src={formData.imageUrl}
                alt={formData.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  const fallback = target.nextSibling as HTMLElement | null;
                  target.style.display = "none";
                  if (fallback) fallback.style.display = "flex";
                }}
              />
              <div className="h-full hidden items-center justify-center text-white font-medium">
                Cover Image Preview
              </div>
            </div>
          )}

          <div className="p-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="chip chip-sky">
                {formData.category || "Category"}
              </span>
              <span className="chip chip-mint">
                {formData.location || "Location"}
              </span>
            </div>

            <h2 className="text-3xl font-bold mb-4">
              {formData.name || "Event Name"}
            </h2>
            <p className="text-muted mb-6">
              {formData.description || "Event description will appear here..."}
            </p>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Calendar
                    className="w-5 h-5"
                    style={{ color: "var(--sky)" }}
                  />
                  <div>
                    <p className="font-medium">
                      {formData.startDate
                        ? new Date(formData.startDate).toLocaleDateString(
                            "id-ID",
                          )
                        : "Start Date"}
                    </p>
                    <p className="text-sm text-muted">
                      {formData.startTime || "Start Time"} -{" "}
                      {formData.endTime || "End Time"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin
                    className="w-5 h-5"
                    style={{ color: "var(--mint)" }}
                  />
                  <div>
                    <p className="font-medium">
                      {formData.location || "Event Location"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5" style={{ color: "var(--rose)" }} />
                  <div>
                    <p className="font-medium">
                      {formData.totalSeats || "0"} Total Seats
                    </p>
                    <p className="text-sm text-muted">Available spots</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Banknote
                    className="w-5 h-5"
                    style={{ color: "var(--banana)" }}
                  />
                  <div>
                    <p className="font-medium">
                      {formData.price
                        ? formatIDR(Number(formData.price) || 0)
                        : "Free"}
                    </p>
                    <p className="text-sm text-muted">Per ticket</p>
                  </div>
                </div>
              </div>
            </div>

            {vouchers.length > 0 && (
              <div className="border-t pt-6">
                <h3 className="font-semibold mb-4">Available Promotions</h3>
                <div className="flex flex-wrap gap-2">
                  {vouchers.map((v) => (
                    <div key={v.id} className="chip chip-banana">
                      {v.code}: {v.discount}
                      {v.discountType === "PERCENTAGE" ? "%" : " IDR"} off
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventCreateDashboard;
