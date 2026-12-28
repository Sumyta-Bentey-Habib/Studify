import React, { useState, useContext, useEffect, useRef } from "react";
import Swal from "sweetalert2";
import Lottie from "lottie-react";
import registrationAnimation from "../../../assets/lottie/registration.json";
import { AuthContext } from "../../../contexts/authcontext/AuthContext";
import { useLocation, useNavigate, NavLink } from "react-router-dom";
import { updateProfile } from "firebase/auth";
import SocialLogin from "../components/SocialLogin";
import useAxios from "../../../hooks/useAxios";
import { useImageUpload } from "../../../hooks/useImageUpload";
import ImageAttachmentField from "../../../components/common/ImageAttachmentField";
import { getPostAuthRedirectPath } from "../../../utils/utils";

const RegistrationPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const {
    fileInputRef,
    selectedImage,
    previewImage,
    imageUrl,
    uploading,
    selectImage,
    uploadSelectedImage,
    resetImage,
  } = useImageUpload();

  const { user, createUser, refreshUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthInProgressRef = useRef(false);

  useEffect(() => {
    document.title = "Registration Page";
  }, []);

  useEffect(() => {
    if (user && !isAuthInProgressRef.current) {
      navigate(getPostAuthRedirectPath(location.state?.from, user.role), {
        replace: true,
      });
    }
  }, [user, location.state, navigate]);

  const axiosSecure = useAxios();
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleUploadImage = async () => {
    if (!selectedImage) {
      Swal.fire("Error", "Please select a profile image first.", "error");
      return;
    }

    try {
      await uploadSelectedImage();
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Profile image uploaded",
        showConfirmButton: false,
        timer: 1800,
      });
    } catch (error) {
      Swal.fire(
        "Upload Failed",
        error.message || "Could not upload profile image.",
        "error"
      );
    }
  };

  const validatePassword = (password) => {
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasLength = password.length >= 6;
    return hasUpper && hasLower && hasLength;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const { password } = formData;

    if (!trimmedName || !trimmedEmail || !password || (!imageUrl && !selectedImage)) {
      Swal.fire("Error", "Please fill out all fields and select a profile image.", "error");
      return;
    }

    if (trimmedName.toUpperCase() === "N/A") {
      Swal.fire("Error", "Please enter a valid name.", "error");
      return;
    }

    if (!validatePassword(password)) {
      Swal.fire(
        "Weak Password",
        "Password must be at least 6 characters and include both uppercase and lowercase letters.",
        "error"
      );
      return;
    }

    isAuthInProgressRef.current = true;
    setSubmitting(true);
    try {
      // Upload profile image before creating the Firebase account so upload failures don't leave partial signups
      const finalPhotoURL = imageUrl || (await uploadSelectedImage());

      // CREATE USER IN FIREBASE
      const result = await createUser(trimmedEmail, password);

      // UPDATE PROFILE
      await updateProfile(result.user, {
        displayName: trimmedName,
        photoURL: finalPhotoURL,
      });

      //  POST TO BACKEND — USE SECURE AXIOS WITH JWT HEADER
      await axiosSecure.post("/users", {
        name: trimmedName,
        email: trimmedEmail,
        photoURL: finalPhotoURL,
      });

      const registeredUser = await refreshUser();

      Swal.fire(
        "Success",
        `Registration completed! Welcome, ${trimmedName}!`,
        "success"
      );

      setFormData({
        name: "",
        email: "",
        password: "",
      });
      resetImage();

      navigate(
        getPostAuthRedirectPath(location.state?.from, registeredUser?.role),
        { replace: true }
      );
    } catch (error) {
      isAuthInProgressRef.current = false;
      console.error("Registration error:", error);
      Swal.fire(
        "Registration Failed",
        error.message || "Error occurred",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-10 md:flex-row bg-gray-50">
      <div className="flex justify-center w-full mb-10 md:w-1/2 md:mb-0">
        <Lottie
          animationData={registrationAnimation}
          loop={true}
          className="w-full max-w-sm md:max-w-md"
        />
      </div>

      <div className="w-full max-w-md p-8 space-y-6 bg-white shadow-xl md:w-1/2 rounded-2xl">
        <h1 className="text-3xl font-bold text-center text-black">Register</h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="name" className="block text-sm text-black">
              Name
            </label>
            <input
              type="text"
              name="name"
              id="name"
              placeholder="Your Name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-400"
              required
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm text-black">
              Email
            </label>
            <input
              type="email"
              name="email"
              id="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-400"
              required
            />
          </div>

          <ImageAttachmentField
            id="signup-profile-image"
            label="Profile Picture"
            required
            fileInputRef={fileInputRef}
            selectedImage={selectedImage}
            previewImage={previewImage}
            imageUrl={imageUrl}
            uploading={uploading}
            disabled={submitting}
            previewAlt="Selected profile picture preview"
            helperText="Select an image to auto-upload when registering, or click Upload Image first."
            onSelectFile={selectImage}
            onUploadClick={handleUploadImage}
          />

          <div>
            <label htmlFor="password" className="block text-sm text-black">
              Password
            </label>
            <input
              type="password"
              name="password"
              id="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-400"
              required
            />
            <p className="mt-1 text-xs text-black">
              Must be at least 6 characters, with uppercase and lowercase letters.
            </p>
          </div>

          <button
            type="submit"
            disabled={uploading || submitting}
            className="w-full py-2 font-semibold text-white rounded-lg bg-violet-500 hover:bg-violet-600 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {uploading
              ? "Uploading Image..."
              : submitting
                ? "Creating Account..."
                : "Register"}
          </button>
        </form>

        <SocialLogin
          action="register"
          onAuthStart={() => {
            isAuthInProgressRef.current = true;
          }}
          onAuthError={() => {
            isAuthInProgressRef.current = false;
          }}
        />

        <p className="text-sm text-center text-black">
          Already have an account?
          <NavLink
            to="/login"
            state={location.state}
            className="ml-1 text-violet-600 hover:underline"
          >
            Login
          </NavLink>
          <br />
          <NavLink to="/" className="ml-1 text-violet-600 hover:underline">
            Return Home
          </NavLink>
        </p>
      </div>
    </div>
  );
};

export default RegistrationPage;
