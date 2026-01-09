// src/pages/Profile/Profile.tsx
import { useState, useEffect } from "react";
import type { SyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar/Sidebar";
import DashboardHeader from "../../components/DashboardHeader/DashboardHeader";

import {
  Loader2,
  User,
  Mail,
  Phone,
  Briefcase,
  Calendar,
  Building,
  MapPin,
} from "lucide-react";

interface ApiProfileData {
  id?: number;
  employeeId?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  email?: string;
  emailAddress?: string;
  phone?: string;
  phoneNumber?: string;
  mobile?: string;
  contactNumber?: string;
  telephone?: string;
  role?: string;
  position?: string;
  designation?: string;
  department?: string;
  dept?: string;
  division?: string;
  departmentName?: string;
  hireDate?: string;
  joinDate?: string;
  startDate?: string;
  dateOfJoining?: string;
  employmentDate?: string;
  profilePicture?: string;
  avatar?: string;
  imageUrl?: string;
  image?: string;
  profileImage?: string;
  status?: string;
  isActive?: boolean;
  active?: boolean;
  accountStatus?: string;
  address?: string;
  fullAddress?: string;
  location?: string;
  streetAddress?: string;
  city?: string;
  cityName?: string;
  town?: string;
  state?: string;
  stateName?: string;
  province?: string;
  region?: string;
  country?: string;
  countryName?: string;
  nation?: string;
  dateOfBirth?: string;
  dob?: string;
  birthDate?: string;
  gender?: string;
  sex?: string;
  genderType?: string;
  [key: string]: any;
}

interface ProfileData {
  name: string;
  role: string;
  email: string;
  phone: string;
  avatar: string;
  employeeId?: string;
  department?: string;
  position?: string;
  joinDate?: string;
  status?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  dateOfBirth?: string;
  gender?: string;
}
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Profile = () => {
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<string>("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfileData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProfileData = async () => {
    setIsLoading(true);
    setError(null);
    setDebugInfo("Starting profile fetch...");

    try {
      let token =
        localStorage.getItem("token") || sessionStorage.getItem("token") || "";

      if (!token) {
        const debugMsg =
          "No authentication token found in localStorage or sessionStorage";
        setDebugInfo(debugMsg);
        throw new Error(debugMsg);
      }

      let tokenPayload: any = null;
      try {
        const tokenParts = token.split(".");
        if (tokenParts.length === 3) {
          tokenPayload = JSON.parse(atob(tokenParts[1]));
          setDebugInfo(
            `Token decoded: ${tokenPayload.email || ""} | ${
              tokenPayload.role || ""
            }`
          );
        }
      } catch {
        setDebugInfo("Token found but could not decode it");
      }

      const headers: HeadersInit = {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token.replace("Bearer ", "").trim()}`,
      };

      setDebugInfo(
        `Making API call to /api/employees/profile (token ...${(
          headers.Authorization || ""
        ).slice(-10)})`
      );

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(
        `${API_BASE_URL}/employees/profile`,
        {
          method: "GET",
          headers,
          signal: controller.signal,
        }
      );

      clearTimeout(timeoutId);

      const responseText = await response.text();
      setDebugInfo(
        (prev) => `${prev}\nresponse length: ${responseText.length} chars`
      );

      if (!response.ok) {
        setDebugInfo((prev) => `${prev}\nerrorText: ${responseText}`);
        throw new Error(
          `HTTP ${response.status} ${response.statusText} ${responseText.substring(
            0,
            100
          )}`
        );
      }

      let apiData: any;
      try {
        apiData = JSON.parse(responseText);
      } catch (e: any) {
        setDebugInfo((prev) => `${prev}\nparse error: ${e?.message || e}`);
        throw new Error("Invalid JSON response from server");
      }

      if (!apiData || typeof apiData !== "object") {
        setDebugInfo((prev) => `${prev}\nAPI returned empty object`);
        if (tokenPayload) {
          const transformedData: ProfileData = {
            name: tokenPayload.name || "User",
            role: tokenPayload.role || "Employee",
            email: tokenPayload.email || "Not provided",
            phone: "Not provided",
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(
              tokenPayload.name || "User"
            )}&background=6938ef&color=fff&bold=true`,
            employeeId: tokenPayload.id?.toString(),
          };
          setProfileData(transformedData);
          setDebugInfo((prev) => `${prev}\nfallback data from token`);
          return;
        }
        throw new Error("Profile data is empty or not available");
      }

      let actualData: ApiProfileData = apiData;

      if (apiData.data && typeof apiData.data === "object") {
        actualData = apiData.data;
        setDebugInfo((prev) => `${prev}\nfound under data key`);
      } else if (apiData.user) {
        actualData = apiData.user;
        setDebugInfo((prev) => `${prev}\nfound under user key`);
      } else if (apiData.employee) {
        actualData = apiData.employee;
        setDebugInfo((prev) => `${prev}\nfound under employee key`);
      } else if (apiData.profile) {
        actualData = apiData.profile;
        setDebugInfo((prev) => `${prev}\nfound under profile key`);
      }

      const transformedData: ProfileData = {
        name:
          actualData.name ||
          `${actualData.firstName || ""} ${actualData.lastName || ""}`.trim() ||
          actualData.fullName ||
          tokenPayload?.name ||
          "User",
        role:
          actualData.role ||
          actualData.position ||
          actualData.designation ||
          tokenPayload?.role ||
          "Partner",
        email:
          actualData.email ||
          actualData.emailAddress ||
          tokenPayload?.email ||
          "Not provided",
        phone:
          actualData.phone ||
          actualData.phoneNumber ||
          actualData.mobile ||
          actualData.contactNumber ||
          actualData.telephone ||
          "Not provided",
        avatar:
          actualData.profilePicture ||
          actualData.avatar ||
          actualData.imageUrl ||
          actualData.image ||
          actualData.profileImage ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(
            actualData.name || tokenPayload?.name || "User"
          )}&background=6938ef&color=fff&bold=true`,
        employeeId:
          actualData.employeeId ||
          actualData.id?.toString() ||
          actualData.employeeID ||
          actualData.userId ||
          tokenPayload?.id?.toString(),
        department:
          actualData.department ||
          actualData.dept ||
          actualData.division ||
          actualData.departmentName,
        position:
          actualData.position ||
          actualData.designation ||
          actualData.jobTitle ||
          actualData.title ||
          actualData.role,
        joinDate:
          actualData.joinDate ||
          actualData.hireDate ||
          actualData.startDate ||
          actualData.dateOfJoining ||
          actualData.employmentDate,
        status:
          actualData.status ??
          (actualData.isActive !== undefined
            ? actualData.isActive
              ? "Active"
              : "Inactive"
            : actualData.active !== undefined
            ? actualData.active
              ? "Active"
              : "Inactive"
            : actualData.accountStatus || "Active"),
        address:
          actualData.address ||
          actualData.fullAddress ||
          actualData.location ||
          actualData.streetAddress,
        city: actualData.city || actualData.cityName || actualData.town,
        state:
          actualData.state ||
          actualData.stateName ||
          actualData.province ||
          actualData.region,
        country:
          actualData.country ||
          actualData.countryName ||
          actualData.nation,
        dateOfBirth:
          actualData.dateOfBirth ||
          actualData.dob ||
          actualData.birthDate,
        gender:
          actualData.gender || actualData.sex || actualData.genderType,
      };

      setDebugInfo(
        (prev) =>
          `${prev}\ntransformed data: ${transformedData.name} ${transformedData.email} ${transformedData.role}`
      );
      setProfileData(transformedData);
    } catch (err: any) {
      if (err instanceof Error) {
        if (err.name === "AbortError") {
          const errorMsg = "Request timeout - Server is not responding";
          setError(errorMsg);
          setDebugInfo((prev) => `${prev}\n${errorMsg}`);
        } else if (err.message.includes("Failed to fetch")) {
          const errorMsg =
            "Cannot connect to server. Check if backend is running on http://localhost:5000";
          setError(errorMsg);
          setDebugInfo((prev) => `${prev}\n${errorMsg}`);
        } else if (err.message.includes("JSON")) {
          setError("Server returned invalid response");
          setDebugInfo((prev) => `${prev}\nServer returned invalid JSON`);
        } else {
          setError(err.message);
          setDebugInfo((prev) => `${prev}\n${err.message}`);
        }
      } else {
        setError("Unknown error occurred");
        setDebugInfo((prev) => `${prev}\nUnknown error occurred`);
      }
      setProfileData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString?: string): string => {
    if (!dateString) return "Not provided";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  const handleRefresh = () => {
    fetchProfileData();
  };

  const handleGoToLogin = () => {
    navigate("/login");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    navigate("/login");
  };

  const handleImageError = (e: SyntheticEvent<HTMLImageElement, Event>) => {
    const target = e.target as HTMLImageElement;
    const name = profileData?.name || "User";
    target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
      name
    )}&background=6938ef&color=fff&bold=true`;
  };

  const handleDebugToken = () => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) {
      try {
        const parts = token.split(".");
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1]));
          alert(
            `Token Debug Info:\nemail: ${payload.email}\nrole: ${payload.role}\nname: ${payload.name}\nid: ${payload.id}\n\npreview: ${token.substring(
              0,
              100
            )}...`
          );
        } else {
          alert("Token format invalid");
        }
      } catch {
        alert("Could not decode token");
      }
    } else {
      alert("No token found in storage");
    }
  };

  const handleUseCurlToken = () => {
    const curlToken =
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjYiLCJlbWFpbCI6InBhcnRuZXI4QGV4YW1wbGUuY29tIiwibmFtZSI6InJvaGVuIERvZSIsInJvbGUiOiJwYXJ0bmVyIiwiaWF0IjoxNzY2Mzk5MTAwLCJleHAiOjE3NjcwMDM5MDB9.occwLduLDjH6VfEdLq-BaZcQwoXrG4XaQm1YeT3wiYA";
    localStorage.setItem("token", curlToken);
    alert("Curl token has been set. Click Refresh Profile to test.");
  };

  const hasProfile = !!profileData;

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <DashboardHeader
          title="PROFILE"
          userName={profileData?.name || "User"}
          userRole={profileData?.role || "Partner"}
          userAvatar={profileData?.avatar}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-5 h-screen">
          {/* Action Buttons */}
          <div className="flex justify-between items-center mb-4 sm:mb-5">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-800">
                My Profile
              </h2>
              <p className="text-[11px] sm:text-xs text-gray-600">
                View and manage your profile information
              </p>
            </div>
            <div className="flex gap-2 sm:gap-3">
              <button
                onClick={handleRefresh}
                disabled={isLoading}
                className="px-3 py-1.5 sm:px-4 sm:py-2 bg-[#6938ef] text-white rounded-lg hover:bg-[#5a2dd4] transition-colors text-xs sm:text-sm font-medium flex items-center gap-1.5 sm:gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-3 h-3 sm:w-4 sm:h-4 animate-spin" />
                    <span>Loading...</span>
                  </>
                ) : (
                  "Refresh Profile"
                )}
              </button>
              {error && error.includes("Session expired") && (
                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 sm:px-4 sm:py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-xs sm:text-sm font-medium shadow-sm"
                >
                  Logout
                </button>
              )}
            </div>
          </div>

          <div className="max-w-7xl mx-auto">
            {/* Error Message */}
            {error && !isLoading && (
              <div className="mb-4 sm:mb-6 p-4 sm:p-5 bg-red-50 border border-red-200 rounded-xl shadow-sm">
                <div className="flex items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-red-100 flex items-center justify-center">
                        <User className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
                      </div>
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-red-800">
                          Unable to Load Profile
                        </h3>
                        <p className="text-xs sm:text-sm text-red-600">
                          {error}
                        </p>
                      </div>
                    </div>

                    {(error.includes("No authentication token") ||
                      error.includes("Session expired") ||
                      error.includes("Unauthorized")) && (
                      <div className="mt-3 p-3 sm:p-4 bg-amber-50 border border-amber-200 rounded-lg">
                        <p className="text-xs sm:text-sm text-amber-800 font-medium mb-1.5">
                          Authentication Required
                        </p>
                        <p className="text-[11px] sm:text-xs text-amber-700">
                          You need to be logged in to view your profile. Please
                          login or check your session.
                        </p>
                        <div className="flex gap-2 mt-2.5">
                          <button
                            onClick={handleGoToLogin}
                            className="px-3 py-1.5 bg-amber-600 text-white rounded text-xs sm:text-sm font-medium hover:bg-amber-700 transition-colors"
                          >
                            Go to Login
                          </button>
                          <button
                            onClick={() => {
                              localStorage.removeItem("token");
                              sessionStorage.removeItem("token");
                              window.location.reload();
                            }}
                            className="px-3 py-1.5 bg-gray-200 text-gray-700 rounded text-xs sm:text-sm font-medium hover:bg-gray-300 transition-colors"
                          >
                            Clear Session & Retry
                          </button>
                        </div>
                      </div>
                    )}

                    {(error.includes("Server") ||
                      error.includes("connect to server")) && (
                      <div className="mt-3 p-3 sm:p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-xs sm:text-sm text-blue-800 font-medium">
                          Troubleshooting Tips
                        </p>
                        <ul className="text-[11px] sm:text-xs text-blue-700 mt-1.5 space-y-1">
                          <li>
                            Check if the backend server is running on
                            http://localhost:5000
                          </li>
                          <li>
                            Open browser DevTools (F12) and check Console tab
                          </li>
                          <li>Check Network tab for API request details</li>
                          <li>
                            Test API with curl:
                            <br />
                            <code className="text-[10px]">
                              curl -H "Authorization: Bearer YOURTOKEN"
                              http://localhost:5000/api/employees/profile
                            </code>
                          </li>
                        </ul>
                        <div className="mt-2.5">
                          <button
                            onClick={() =>
                              window.open(
                                "http://localhost:5000/api/employees/profile",
                                "_blank"
                              )
                            }
                            className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs sm:text-sm font-medium hover:bg-blue-700 transition-colors"
                          >
                            Test API in New Tab
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-red-200">
                      <button
                        onClick={fetchProfileData}
                        className="px-3 py-1.5 bg-[#6938ef] text-white rounded text-xs sm:text-sm font-medium hover:bg-[#5a2dd4] transition-colors shadow-sm"
                      >
                        Try Again
                      </button>
                      <button
                        onClick={() => window.location.reload()}
                        className="px-3 py-1.5 bg-gray-200 text-gray-700 rounded text-xs sm:text-sm font-medium hover:bg-gray-300 transition-colors"
                      >
                        Refresh Page
                      </button>
                      <button
                        onClick={() => {
                          console.log("DEBUG INFO");
                          console.log(
                            "Token:",
                            (localStorage.getItem("token") || "").substring(
                              0,
                              100
                            )
                          );
                          console.log(
                            "API URL:",
                            "http://localhost:5000/api/employees/profile"
                          );
                          console.log("Debug Info:", debugInfo);
                          alert(
                            "Debug info logged to console. Press F12 to view."
                          );
                        }}
                        className="px-3 py-1.5 bg-gray-600 text-white rounded text-xs sm:text-sm font-medium hover:bg-gray-700 transition-colors"
                      >
                        Log Debug Info
                      </button>
                      <button
                        onClick={handleDebugToken}
                        className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded text-xs sm:text-sm font-medium hover:bg-slate-200 transition-colors"
                      >
                        Inspect Token
                      </button>
                      <button
                        onClick={handleUseCurlToken}
                        className="px-3 py-1.5 bg-emerald-600 text-white rounded text-xs sm:text-sm font-medium hover:bg-emerald-700 transition-colors"
                      >
                        Use Test Token
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Loading State */}
            {isLoading && (
              <div className="flex flex-col items-center justify-center min-h-[420px] bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-gray-200 border-t-[#6938ef] animate-spin" />
                </div>
                <p className="mt-4 text-sm sm:text-base text-gray-600 font-medium">
                  Loading your profile...
                </p>
                <p className="text-[11px] sm:text-xs text-gray-400 mt-1.5">
                  Fetching data from server
                </p>
                <div className="mt-3 text-[10px] sm:text-xs text-gray-500 text-center space-y-1">
                  <p>API: http://localhost:5000/api/employees/profile</p>
                  <p>Debug: {debugInfo.split("\n")[0] || "Starting..."}</p>
                </div>
              </div>
            )}

            {/* Profile Details */}
            {!isLoading && hasProfile && profileData && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Header */}
                <div className="h-32 sm:h-36 bg-gradient-to-r from-[#6938ef] to-[#8b5cf6] relative">
                  <div className="absolute inset-0 flex items-center justify-center opacity-10">
                    <User className="w-24 h-24 sm:w-28 sm:h-28 text-white" />
                  </div>
                </div>

                <div className="relative px-4 sm:px-6 pb-6 sm:pb-8">
                  <div className="flex flex-col md:flex-row md:items-end justify-between">
                    <div className="flex flex-col md:flex-row items-center md:items-end gap-4 sm:gap-6">
                      <div className="relative -mt-16 sm:-mt-20">
                        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-white shadow-xl bg-gray-100 flex items-center justify-center">
                          <img
                            src={profileData.avatar}
                            alt={profileData.name}
                            className="w-full h-full object-cover"
                            onError={handleImageError}
                          />
                        </div>
                        {profileData.status && (
                          <div className="absolute bottom-3 right-3 w-5 h-5 sm:w-6 sm:h-6 rounded-full border-3 sm:border-4 border-white">
                            <div
                              className={`w-full h-full rounded-full ${
                                profileData.status === "Active"
                                  ? "bg-green-500"
                                  : "bg-gray-400"
                              } shadow-md`}
                            />
                          </div>
                        )}
                      </div>

                      <div className="text-center md:text-left mt-3 md:mt-0">
                        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">
                          {profileData.name}
                        </h1>
                        <div className="mt-2 flex flex-wrap gap-1.5 sm:gap-2 justify-center md:justify-start">
                          <span className="inline-block px-3 py-1 bg-[#6938ef] text-white rounded-full text-xs font-semibold shadow-sm">
                            {profileData.role}
                          </span>
                          {profileData.employeeId && (
                            <span className="inline-block px-2.5 py-1 bg-gray-100 text-gray-700 rounded-full text-[11px] sm:text-xs font-medium">
                              <span className="font-semibold">ID</span>{" "}
                              {profileData.employeeId}
                            </span>
                          )}
                          {profileData.gender && (
                            <span className="inline-block px-2.5 py-1 bg-gray-100 text-gray-700 rounded-full text-[11px] sm:text-xs font-medium">
                              {profileData.gender}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 md:mt-0 flex justify-center md:block">
                      <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-gray-600">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="font-medium">
                          Last updated: Just now
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Info Grid */}
                <div className="mt-2 px-4 sm:px-6 pb-6 sm:pb-8">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                    {/* Personal */}
                    <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 sm:p-6 border border-gray-200 shadow-sm">
                      <div className="flex items-center justify-between mb-4 sm:mb-5">
                        <h3 className="text-sm sm:text-base font-bold text-gray-800 flex items-center gap-2.5">
                          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#6938ef]/10 flex items-center justify-center">
                            <User className="w-5 h-5 text-[#6938ef]" />
                          </div>
                          <span>Personal Information</span>
                        </h3>
                        <span className="text-[10px] sm:text-xs font-semibold text-[#6938ef] bg-[#6938ef]/10 px-2.5 py-1 rounded-full">
                          BASIC
                        </span>
                      </div>

                      <div className="space-y-4 sm:space-y-5">
                        <div className="flex items-start gap-3 sm:gap-4 p-2.5 sm:p-3 hover:bg-gray-50 rounded-lg transition-colors">
                          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#6938ef]/10 flex items-center justify-center flex-shrink-0">
                            <Mail className="w-5 h-5 text-[#6938ef]" />
                          </div>
                          <div className="flex-1">
                            <p className="text-[10px] sm:text-xs text-gray-500 font-medium uppercase tracking-wider">
                              Email Address
                            </p>
                            <p className="text-sm text-gray-900 font-semibold mt-1 break-all">
                              {profileData.email}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 sm:gap-4 p-2.5 sm:p-3 hover:bg-gray-50 rounded-lg transition-colors">
                          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#6938ef]/10 flex items-center justify-center flex-shrink-0">
                            <Phone className="w-5 h-5 text-[#6938ef]" />
                          </div>
                          <div className="flex-1">
                            <p className="text-[10px] sm:text-xs text-gray-500 font-medium uppercase tracking-wider">
                              Phone Number
                            </p>
                            <p className="text-sm text-gray-900 font-semibold mt-1">
                              {profileData.phone}
                            </p>
                          </div>
                        </div>

                        {profileData.dateOfBirth && (
                          <div className="flex items-start gap-3 sm:gap-4 p-2.5 sm:p-3 hover:bg-gray-50 rounded-lg transition-colors">
                            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#6938ef]/10 flex items-center justify-center flex-shrink-0">
                              <Calendar className="w-5 h-5 text-[#6938ef]" />
                            </div>
                            <div className="flex-1">
                              <p className="text-[10px] sm:text-xs text-gray-500 font-medium uppercase tracking-wider">
                                Date of Birth
                              </p>
                              <p className="text-sm text-gray-900 font-semibold mt-1">
                                {formatDate(profileData.dateOfBirth)}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Employment */}
                    <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 sm:p-6 border border-gray-200 shadow-sm">
                      <div className="flex items-center justify-between mb-4 sm:mb-5">
                        <h3 className="text-sm sm:text-base font-bold text-gray-800 flex items-center gap-2.5">
                          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#6938ef]/10 flex items-center justify-center">
                            <Briefcase className="w-5 h-5 text-[#6938ef]" />
                          </div>
                          <span>Employment Details</span>
                        </h3>
                        <span className="text-[10px] sm:text-xs font-semibold text-green-600 bg-green-100 px-2.5 py-1 rounded-full">
                          WORK
                        </span>
                      </div>

                      <div className="space-y-4 sm:space-y-5">
                        {profileData.department && (
                          <div className="flex items-start gap-3 sm:gap-4 p-2.5 sm:p-3 hover:bg-gray-50 rounded-lg transition-colors">
                            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#6938ef]/10 flex items-center justify-center flex-shrink-0">
                              <Building className="w-5 h-5 text-[#6938ef]" />
                            </div>
                            <div className="flex-1">
                              <p className="text-[10px] sm:text-xs text-gray-500 font-medium uppercase tracking-wider">
                                Department
                              </p>
                              <p className="text-sm text-gray-900 font-semibold mt-1">
                                {profileData.department}
                              </p>
                            </div>
                          </div>
                        )}

                        {profileData.position && (
                          <div className="flex items-start gap-3 sm:gap-4 p-2.5 sm:p-3 hover:bg-gray-50 rounded-lg transition-colors">
                            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#6938ef]/10 flex items-center justify-center flex-shrink-0">
                              <Briefcase className="w-5 h-5 text-[#6938ef]" />
                            </div>
                            <div className="flex-1">
                              <p className="text-[10px] sm:text-xs text-gray-500 font-medium uppercase tracking-wider">
                                Position
                              </p>
                              <p className="text-sm text-gray-900 font-semibold mt-1">
                                {profileData.position}
                              </p>
                            </div>
                          </div>
                        )}

                        {profileData.joinDate && (
                          <div className="flex items-start gap-3 sm:gap-4 p-2.5 sm:p-3 hover:bg-gray-50 rounded-lg transition-colors">
                            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#6938ef]/10 flex items-center justify-center flex-shrink-0">
                              <Calendar className="w-5 h-5 text-[#6938ef]" />
                            </div>
                            <div className="flex-1">
                              <p className="text-[10px] sm:text-xs text-gray-500 font-medium uppercase tracking-wider">
                                Join Date
                              </p>
                              <p className="text-sm text-gray-900 font-semibold mt-1">
                                {formatDate(profileData.joinDate)}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Address */}
                    <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 sm:p-6 border border-gray-200 shadow-sm">
                      <div className="flex items-center justify-between mb-4 sm:mb-5">
                        <h3 className="text-sm sm:text-base font-bold text-gray-800 flex items-center gap-2.5">
                          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#6938ef]/10 flex items-center justify-center">
                            <MapPin className="w-5 h-5 text-[#6938ef]" />
                          </div>
                          <span>Address Information</span>
                        </h3>
                        <span className="text-[10px] sm:text-xs font-semibold text-blue-600 bg-blue-100 px-2.5 py-1 rounded-full">
                          LOCATION
                        </span>
                      </div>

                      <div className="space-y-4 sm:space-y-5">
                        {profileData.address && (
                          <div className="flex items-start gap-3 sm:gap-4 p-2.5 sm:p-3 hover:bg-gray-50 rounded-lg transition-colors">
                            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#6938ef]/10 flex items-center justify-center flex-shrink-0">
                              <MapPin className="w-5 h-5 text-[#6938ef]" />
                            </div>
                            <div className="flex-1">
                              <p className="text-[10px] sm:text-xs text-gray-500 font-medium uppercase tracking-wider">
                                Address
                              </p>
                              <p className="text-sm text-gray-900 font-semibold mt-1">
                                {profileData.address}
                              </p>
                            </div>
                          </div>
                        )}

                        {(profileData.city || profileData.state) && (
                          <div className="flex items-start gap-3 sm:gap-4 p-2.5 sm:p-3 hover:bg-gray-50 rounded-lg transition-colors">
                            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#6938ef]/10 flex items-center justify-center flex-shrink-0">
                              <Building className="w-5 h-5 text-[#6938ef]" />
                            </div>
                            <div className="flex-1">
                              <p className="text-[10px] sm:text-xs text-gray-500 font-medium uppercase tracking-wider">
                                City / State
                              </p>
                              <p className="text-sm text-gray-900 font-semibold mt-1">
                                {[profileData.city, profileData.state]
                                  .filter(Boolean)
                                  .join(", ")}
                              </p>
                            </div>
                          </div>
                        )}

                        {profileData.country && (
                          <div className="flex items-start gap-3 sm:gap-4 p-2.5 sm:p-3 hover:bg-gray-50 rounded-lg transition-colors">
                            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#6938ef]/10 flex items-center justify-center flex-shrink-0">
                              <MapPin className="w-5 h-5 text-[#6938ef]" />
                            </div>
                            <div className="flex-1">
                              <p className="text-[10px] sm:text-xs text-gray-500 font-medium uppercase tracking-wider">
                                Country
                              </p>
                              <p className="text-sm text-gray-900 font-semibold mt-1">
                                {profileData.country}
                              </p>
                            </div>
                          </div>
                        )}

                        {!profileData.address &&
                          !profileData.city &&
                          !profileData.state &&
                          !profileData.country && (
                            <div className="text-center py-6 sm:py-8">
                              <MapPin className="w-9 h-9 sm:w-11 sm:h-11 text-gray-300 mx-auto mb-2.5" />
                              <p className="text-xs sm:text-sm text-gray-500">
                                No address information available
                              </p>
                              <p className="text-[10px] sm:text-xs text-gray-400 mt-1">
                                Update your profile to add address details
                              </p>
                            </div>
                          )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* No data state */}
            {!isLoading && !error && !hasProfile && (
              <div className="text-center py-12 sm:py-16 bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-6 sm:mb-8 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center shadow-inner">
                  <User className="w-9 h-9 sm:w-12 sm:h-12 text-gray-400" />
                </div>
                <h3 className="text-lg sm:text-2xl font-bold text-gray-800 mb-3 sm:mb-4">
                  No Profile Data Available
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 max-w-lg mx-auto mb-7 sm:mb-10 leading-relaxed">
                  Profile information could not be retrieved. This might be due
                  to a missing setup or temporary server issue.
                </p>
                <div className="max-w-md mx-auto mb-7 sm:mb-10 text-left bg-gray-50 p-4 sm:p-6 rounded-lg">
                  <ul className="space-y-2.5 sm:space-y-3 text-[11px] sm:text-sm text-gray-600">
                    <li className="flex items-start gap-2.5 sm:gap-3">
                      <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                        1
                      </div>
                      <span>Your session may have expired.</span>
                    </li>
                    <li className="flex items-start gap-2.5 sm:gap-3">
                      <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                        2
                      </div>
                      <span>The API endpoint might be temporarily unavailable.</span>
                    </li>
                    <li className="flex items-start gap-2.5 sm:gap-3">
                      <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                        3
                      </div>
                      <span>Your profile data may not be set up yet.</span>
                    </li>
                  </ul>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
                  <button
                    onClick={fetchProfileData}
                    className="px-6 sm:px-8 py-2.5 sm:py-3 bg-[#6938ef] text-white rounded-lg font-semibold text-xs sm:text-sm hover:bg-[#5a2dd4] transition-colors shadow-sm flex items-center justify-center gap-1.5 sm:gap-2"
                  >
                    <Loader2 className="w-3 h-3 sm:w-4 sm:h-4" />
                    Retry Loading
                  </button>
                  <button
                    onClick={() => window.location.reload()}
                    className="px-6 sm:px-8 py-2.5 sm:py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold text-xs sm:text-sm hover:bg-gray-200 transition-colors"
                  >
                    Refresh Page
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Profile;
