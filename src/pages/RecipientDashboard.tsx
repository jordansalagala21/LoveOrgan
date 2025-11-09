import React, { useState, useEffect } from "react";
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Stack,
  Avatar,
  Chip,
  Divider,
  alpha,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  IconButton,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import FavoriteIcon from "@mui/icons-material/Favorite";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import PsychologyIcon from "@mui/icons-material/Psychology";
import LogoutIcon from "@mui/icons-material/Logout";
import DeleteIcon from "@mui/icons-material/Delete";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import { auth, db, storage } from "../firebase";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

const ACCENT_COLOR = "#1976D2";
const GRADIENT_START = "#1976D2";
const GRADIENT_END = "#42A5F5";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const ORGANS = [
  "Heart",
  "Liver",
  "Kidneys",
  "Lungs",
  "Pancreas",
  "Intestines",
  "Corneas",
  "Skin",
  "Bone Marrow",
  "Tissue",
];
const URGENCY_LEVELS = [
  "Critical - Immediate need",
  "High - Within 6 months",
  "Moderate - Within 1 year",
  "Low - Monitoring",
];
const CURRENT_MEDICAL_CONDITIONS = [
  "End-Stage Renal Disease (ESRD)",
  "Heart Failure",
  "Liver Cirrhosis",
  "Lung Disease (COPD/Emphysema)",
  "Type 1 Diabetes with Complications",
  "Corneal Blindness",
  "Bone Marrow Failure",
  "Intestinal Failure",
  "Pancreatic Disease",
  "Other Critical Condition",
];
const MEDICAL_HISTORY_OPTIONS = [
  "None",
  "Diabetes",
  "Hypertension",
  "Heart Disease",
  "Kidney Disease",
  "Liver Disease",
  "Lung Disease",
  "Cancer (in remission)",
  "Autoimmune Disorders",
  "Previous Organ Transplant",
  "Blood Disorders",
  "Infectious Diseases",
  "Mental Health Conditions",
  "Other",
];
const MEDICATIONS = [
  "None",
  "Blood Pressure Medications",
  "Diabetes Medications (Insulin/Metformin)",
  "Blood Thinners (Aspirin/Warfarin)",
  "Cholesterol Medications (Statins)",
  "Antidepressants",
  "Pain Medications",
  "Antibiotics (Current)",
  "Immunosuppressants",
  "Hormone Therapy",
  "Other",
];
const ALLERGIES_OPTIONS = [
  "None",
  "Penicillin",
  "Sulfa Drugs",
  "Aspirin",
  "Latex",
  "Food Allergies (Peanuts, Shellfish, etc.)",
  "Environmental Allergies (Pollen, Dust, etc.)",
  "Contrast Dye",
  "Other Medications",
  "Other",
];
const WAITING_LIST_DURATION = [
  "Less than 1 month",
  "1-3 months",
  "3-6 months",
  "6-12 months",
  "1-2 years",
  "2-5 years",
  "More than 5 years",
];

interface UserData {
  name?: string;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  requiredOrgan?: string;
  urgencyLevel?: string;
  phone?: string;
  currentCondition?: string;
  medicalHistory?: string;
  medications?: string;
  allergies?: string;
  hospital?: string;
  waitingTime?: string;
  height?: number;
  weight?: number;
  profilePicture?: string;
  photos?: string[]; // Array of additional photos
  story?: string;
  firstLogin?: boolean;
  hasSeenWelcome?: boolean;
  socialMedia?: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
  };
  contactPreferences?: {
    email?: boolean;
    phone?: boolean;
    sms?: boolean;
  };
  [key: string]: any;
}

interface AIGuidance {
  recommendations: string[];
  insights: string[];
  actionItems: string[];
  encouragement: string;
}

const RecipientDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [profileComplete, setProfileComplete] = useState(false);
  const [isFirstLogin, setIsFirstLogin] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [tabValue, setTabValue] = useState(0);
  const [aiGuidance, setAiGuidance] = useState<AIGuidance | null>(null);
  const [loadingGuidance, setLoadingGuidance] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  const [editForm, setEditForm] = useState({
    name: "",
    dateOfBirth: "",
    gender: "",
    bloodGroup: "",
    requiredOrgan: "",
    urgencyLevel: "",
    phone: "",
    currentCondition: "",
    medicalHistory: "",
    medications: "",
    allergies: "",
    hospital: "",
    waitingTime: "",
    height: "",
    weight: "",
    story: "",
    facebook: "",
    instagram: "",
    twitter: "",
  });

  useEffect(() => {
    fetchUserData();
  }, []);

  useEffect(() => {
    if (profileComplete && userData) {
      // Also fetch AI guidance when profile becomes complete
      if (!aiGuidance && !loadingGuidance) {
        fetchAIGuidance(userData);
      }
    }
  }, [profileComplete, userData]);

  const fetchUserData = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data() as UserData;
        setUserData(data);

        // Check if this is first login (hasn't seen welcome screen)
        const firstLogin =
          data.firstLogin === undefined ||
          data.firstLogin === true ||
          !data.hasSeenWelcome;
        setIsFirstLogin(firstLogin);

        // Initialize edit form with all user data
        setEditForm({
          name: data.name || "",
          dateOfBirth: data.dateOfBirth || "",
          gender: data.gender || "",
          bloodGroup: data.bloodGroup || "",
          requiredOrgan: data.requiredOrgan || "",
          urgencyLevel: data.urgencyLevel || "",
          phone: data.phone || "",
          currentCondition: data.currentCondition || "",
          medicalHistory: data.medicalHistory || "",
          medications: data.medications || "",
          allergies: data.allergies || "",
          hospital: data.hospital || "",
          waitingTime: data.waitingTime || "",
          height: data.height?.toString() || "",
          weight: data.weight?.toString() || "",
          story: data.story || "",
          facebook: data.socialMedia?.facebook || "",
          instagram: data.socialMedia?.instagram || "",
          twitter: data.socialMedia?.twitter || "",
        });

        // Check if profile is complete
        const isComplete =
          data.profilePicture && data.story && data.story.trim().length > 50;
        setProfileComplete(!!isComplete);

        // Fetch AI guidance if profile is complete (always fetch, not just on first login)
        if (isComplete) {
          fetchAIGuidance(data);
        }
      }
    } catch (err: any) {
      setError("Failed to load profile data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markWelcomeAsSeen = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      await updateDoc(doc(db, "users", user.uid), {
        firstLogin: false,
        hasSeenWelcome: true,
      });

      setIsFirstLogin(false);

      // Fetch AI guidance after marking welcome as seen
      if (userData) {
        fetchAIGuidance(userData);
      }
    } catch (err) {
      console.error("Error marking welcome as seen:", err);
    }
  };

  const fetchAIGuidance = async (data: UserData) => {
    setLoadingGuidance(true);
    setError(""); // Clear previous errors
    try {
      // Prepare profile data for AI analysis
      const profileSummary = {
        name: data.name,
        requiredOrgan: data.requiredOrgan,
        urgencyLevel: data.urgencyLevel,
        bloodGroup: data.bloodGroup,
        currentCondition: data.currentCondition,
        medicalHistory: data.medicalHistory,
        medications: data.medications,
        allergies: data.allergies,
        waitingTime: data.waitingTime,
        hospital: data.hospital,
        hasStory: !!(data.story && data.story.trim().length > 50),
        hasProfilePicture: !!data.profilePicture,
        storyLength: data.story?.length || 0,
      };

      // Check if API key is configured
      const apiKey = import.meta.env.VITE_AI_API_KEY;
      if (!apiKey || apiKey === "your_openai_api_key_here") {
        console.log("No valid API key configured. Using default guidance.");
        setAiGuidance(getDefaultGuidance(profileSummary));
        return;
      }

      // Call AI API (you can replace this with your preferred AI service)
      const guidance = await getAIGuidance(profileSummary);
      setAiGuidance(guidance);
    } catch (err: any) {
      console.error("Error fetching AI guidance:", err);
      // Show user-friendly error message
      const errorMessage = err.message || "Failed to fetch AI guidance";
      if (
        errorMessage.includes("401") ||
        errorMessage.includes("Unauthorized")
      ) {
        setError(
          "Invalid API key. Please check your .env file and restart the server."
        );
      } else if (
        errorMessage.includes("429") ||
        errorMessage.includes("rate limit")
      ) {
        setError("API rate limit exceeded. Please try again later.");
      } else if (errorMessage.includes("insufficient_quota")) {
        setError(
          "Insufficient API credits. Please add credits to your OpenAI account."
        );
      } else {
        setError("Using default guidance. AI API error: " + errorMessage);
      }
      // Fallback to default guidance if API fails
      setAiGuidance(getDefaultGuidance(data));
    } finally {
      setLoadingGuidance(false);
    }
  };

  // Helper function to parse AI response (for OpenAI or similar services)
  const parseAIResponse = (aiText: string, profileData: any): AIGuidance => {
    try {
      // Try to parse as JSON first
      const parsed = JSON.parse(aiText);
      if (
        parsed.recommendations &&
        parsed.insights &&
        parsed.actionItems &&
        parsed.encouragement
      ) {
        return parsed;
      }
    } catch (e) {
      // If not JSON, try to extract structured data from text
    }

    // Fallback: Extract structured information from text response
    const recommendations: string[] = [];
    const insights: string[] = [];
    const actionItems: string[] = [];
    let encouragement =
      "You're taking important steps in your transplant journey. Stay positive and keep your profile updated.";

    // Simple parsing logic (you can enhance this based on your AI's response format)
    const lines = aiText.split("\n");
    let currentSection = "";

    for (const line of lines) {
      const lowerLine = line.toLowerCase().trim();
      if (
        lowerLine.includes("recommendation") ||
        lowerLine.includes("suggestion")
      ) {
        currentSection = "recommendations";
      } else if (
        lowerLine.includes("insight") ||
        lowerLine.includes("observation")
      ) {
        currentSection = "insights";
      } else if (lowerLine.includes("action") || lowerLine.includes("todo")) {
        currentSection = "actionItems";
      } else if (
        lowerLine.includes("encouragement") ||
        lowerLine.includes("motivation")
      ) {
        currentSection = "encouragement";
      } else if (line.trim().startsWith("-") || line.trim().startsWith("•")) {
        const item = line.trim().substring(1).trim();
        if (currentSection === "recommendations") {
          recommendations.push(item);
        } else if (currentSection === "insights") {
          insights.push(item);
        } else if (currentSection === "actionItems") {
          actionItems.push(item);
        }
      } else if (
        line.trim().length > 20 &&
        currentSection === "encouragement"
      ) {
        encouragement = line.trim();
      }
    }

    const defaultGuidance = getDefaultGuidance(profileData);
    return {
      recommendations:
        recommendations.length > 0
          ? recommendations
          : defaultGuidance.recommendations,
      insights: insights.length > 0 ? insights : defaultGuidance.insights,
      actionItems:
        actionItems.length > 0 ? actionItems : defaultGuidance.actionItems,
      encouragement: encouragement || defaultGuidance.encouragement,
    };
  };

  // AI Guidance function - Configure this to use your preferred AI service
  const getAIGuidance = async (profileData: any): Promise<AIGuidance> => {
    // Get API key from environment variable (create .env file with VITE_AI_API_KEY=your_key)
    const apiKey = import.meta.env.VITE_AI_API_KEY;
    const apiEndpoint = import.meta.env.VITE_AI_API_ENDPOINT;

    // Option 1: Use OpenAI API
    if (apiKey && !apiEndpoint) {
      try {
        const response = await fetch(
          "https://api.openai.com/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model: "gpt-4o-mini", // or 'gpt-4', 'gpt-3.5-turbo'
              messages: [
                {
                  role: "system",
                  content: `You are a compassionate healthcare advisor helping organ transplant recipients. 
                Provide personalized guidance based on their profile. Return a JSON object with this structure:
                {
                  "recommendations": ["array of recommendation strings"],
                  "insights": ["array of insight strings"],
                  "actionItems": ["array of actionable items"],
                  "encouragement": "a supportive, personalized message"
                }`,
                },
                {
                  role: "user",
                  content: `Analyze this recipient profile and provide personalized guidance in JSON format:
                
                Name: ${profileData.name || "Not provided"}
                Required Organ: ${profileData.requiredOrgan || "Not specified"}
                Urgency Level: ${profileData.urgencyLevel || "Not specified"}
                Blood Group: ${profileData.bloodGroup || "Not provided"}
                Current Condition: ${
                  profileData.currentCondition || "Not provided"
                }
                Medical History: ${profileData.medicalHistory || "Not provided"}
                Medications: ${profileData.medications || "Not provided"}
                Allergies: ${profileData.allergies || "None"}
                Waiting Time: ${profileData.waitingTime || "Not specified"}
                Hospital: ${profileData.hospital || "Not specified"}
                Has Story: ${profileData.hasStory ? "Yes" : "No"}
                Has Profile Picture: ${
                  profileData.hasProfilePicture ? "Yes" : "No"
                }
                
                Provide empathetic, actionable guidance to help them on their transplant journey.`,
                },
              ],
              response_format: { type: "json_object" },
              temperature: 0.7,
            }),
          }
        );

        if (!response.ok) {
          // Try to get detailed error information
          let errorMessage = response.statusText || `HTTP ${response.status}`;
          try {
            const errorData = await response.json();
            if (errorData.error) {
              errorMessage =
                errorData.error.message || errorData.error.code || errorMessage;
            }
            console.error("OpenAI API error details:", {
              status: response.status,
              statusText: response.statusText,
              error: errorData,
            });
          } catch (e) {
            // If we can't parse error JSON, use status text
            console.error("OpenAI API error:", {
              status: response.status,
              statusText: response.statusText,
            });
          }
          throw new Error(
            `OpenAI API error: ${errorMessage} (Status: ${response.status})`
          );
        }

        const data = await response.json();
        const aiResponse = data.choices[0]?.message?.content || "";

        if (!aiResponse) {
          console.warn("Empty response from OpenAI API");
          throw new Error("Empty response from OpenAI API");
        }

        // Parse the JSON response
        try {
          const parsed = JSON.parse(aiResponse);
          return {
            recommendations: parsed.recommendations || [],
            insights: parsed.insights || [],
            actionItems: parsed.actionItems || [],
            encouragement:
              parsed.encouragement ||
              getDefaultGuidance(profileData).encouragement,
          };
        } catch (parseError) {
          console.warn(
            "Failed to parse JSON response, trying text parser:",
            parseError
          );
          // If parsing fails, try the text parser
          return parseAIResponse(aiResponse, profileData);
        }
      } catch (error: any) {
        console.error("OpenAI API error:", error);
        // Re-throw with more context for better error handling
        if (error.message) {
          throw error;
        }
        throw new Error(`OpenAI API error: ${error.toString()}`);
      }
    }

    // Option 2: Use custom API endpoint
    if (apiEndpoint) {
      try {
        const response = await fetch(apiEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(apiKey && { Authorization: `Bearer ${apiKey}` }),
          },
          body: JSON.stringify({
            profileData,
            type: "recipient_guidance",
          }),
        });

        if (!response.ok) {
          throw new Error(`API error: ${response.statusText}`);
        }

        const data = await response.json();

        // Ensure the response matches our AIGuidance interface
        if (
          data.recommendations &&
          data.insights &&
          data.actionItems &&
          data.encouragement
        ) {
          return data;
        } else {
          // Try to parse if it's in a different format
          return parseAIResponse(JSON.stringify(data), profileData);
        }
      } catch (error) {
        console.error("Custom API error:", error);
        // Fallback to default guidance
        return getDefaultGuidance(profileData);
      }
    }

    // Option 3: Fallback to intelligent default guidance (no API configured)
    console.log(
      "No AI API configured. Using default guidance. To enable AI, set VITE_AI_API_KEY or VITE_AI_API_ENDPOINT in .env file"
    );
    return getDefaultGuidance(profileData);
  };

  const getDefaultGuidance = (data: any): AIGuidance => {
    const recommendations: string[] = [];
    const insights: string[] = [];
    const actionItems: string[] = [];

    // Analyze urgency level
    if (data.urgencyLevel?.includes("Critical")) {
      insights.push(
        "Your condition is marked as critical. We're prioritizing finding compatible donors for you."
      );
      actionItems.push(
        "Ensure all medical documents are up to date and easily accessible."
      );
      actionItems.push(
        "Stay in close contact with your medical team at " +
          (data.hospital || "your hospital") +
          "."
      );
    } else if (data.urgencyLevel?.includes("High")) {
      insights.push(
        "You have a high-priority need. We're actively searching for matches."
      );
      actionItems.push(
        "Consider expanding your network to increase donor awareness."
      );
    }

    // Analyze waiting time
    if (data.waitingTime?.includes("More than 5 years")) {
      insights.push(
        "You've been waiting for a long time. Your patience and resilience are admirable."
      );
      recommendations.push(
        "Consider discussing alternative treatment options with your medical team."
      );
      recommendations.push(
        "Join support groups to connect with others in similar situations."
      );
    } else if (data.waitingTime?.includes("Less than 1 month")) {
      insights.push(
        "You're newly on the waiting list. We'll help you get started on the right foot."
      );
      actionItems.push(
        "Complete your profile to maximize your matching opportunities."
      );
    }

    // Analyze profile completeness
    if (!data.hasProfilePicture) {
      actionItems.push(
        "Add a profile picture to help donors connect with you personally."
      );
    }
    if (!data.hasStory || data.storyLength < 100) {
      actionItems.push(
        "Expand your story (aim for 100+ words) to help donors understand your journey."
      );
      recommendations.push(
        "Share details about your family, hobbies, or what you're looking forward to after transplant."
      );
    }

    // Analyze medical condition
    if (data.currentCondition) {
      insights.push(
        `Based on your condition (${data.currentCondition}), maintaining your current health is crucial.`
      );
      recommendations.push(
        "Follow your medication schedule strictly and attend all medical appointments."
      );
      recommendations.push(
        "Maintain a healthy lifestyle as much as possible given your condition."
      );
    }

    // Analyze blood group
    if (data.bloodGroup === "O-" || data.bloodGroup === "O+") {
      insights.push(
        "Your blood type (O) is the most common, which increases your matching potential."
      );
    } else if (data.bloodGroup?.includes("AB")) {
      insights.push(
        "Your blood type (AB) is rare but can receive from all blood types, which is advantageous."
      );
    }

    // Default encouragement
    const encouragement =
      "You're taking important steps in your transplant journey. Stay positive and keep your profile updated. Our community is here to support you every step of the way.";

    return {
      recommendations:
        recommendations.length > 0
          ? recommendations
          : [
              "Keep your medical information up to date",
              "Engage with potential donors through your story",
              "Stay connected with your medical team",
            ],
      insights:
        insights.length > 0
          ? insights
          : [
              "Your profile is helping us find the best matches for you",
              "Every day brings new opportunities for a match",
            ],
      actionItems:
        actionItems.length > 0
          ? actionItems
          : [
              "Review and update your profile regularly",
              "Share your story with friends and family",
            ],
      encouragement,
    };
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const user = auth.currentUser;
      if (!user) {
        setError("You must be logged in to upload images");
        return;
      }

      const timestamp = Date.now();
      const fileExtension = file.name.split(".").pop();
      const fileName = `${user.uid}_${timestamp}.${fileExtension}`;
      const storageRef = ref(storage, `profile-pictures/${fileName}`);

      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);

      await updateDoc(doc(db, "users", user.uid), {
        profilePicture: downloadURL,
      });

      setUserData((prev) => ({ ...prev, profilePicture: downloadURL }));
      setSuccess("Profile picture updated successfully!");
      setTimeout(() => setSuccess(""), 3000);

      const isComplete =
        downloadURL && userData?.story && userData.story.trim().length > 50;
      setProfileComplete(!!isComplete);
    } catch (err: any) {
      console.error("Upload error:", err);
      if (err.code === "storage/unauthorized") {
        setError(
          "You don't have permission to upload. Please check Firebase Storage rules."
        );
      } else if (err.code === "storage/unknown") {
        setError(
          "An unknown error occurred. Please check Firebase Storage configuration."
        );
      } else if (err.code === "storage/object-not-found") {
        setError(
          "Storage bucket not found. Please check Firebase Storage configuration."
        );
      } else {
        setError(`Failed to upload image: ${err.message || "Unknown error"}`);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleMultiplePhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingPhotos(true);
    setError("");

    try {
      const user = auth.currentUser;
      if (!user) {
        setError("You must be logged in to upload photos");
        return;
      }

      const uploadedUrls: string[] = [];
      const currentPhotos = userData?.photos || [];

      // Upload each file
      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        // Validate file
        if (file.size > 5 * 1024 * 1024) {
          setError(`Image ${file.name} is too large (max 5MB)`);
          continue;
        }

        if (!file.type.startsWith("image/")) {
          setError(`File ${file.name} is not an image`);
          continue;
        }

        // Create unique filename
        const timestamp = Date.now();
        const fileExtension = file.name.split(".").pop();
        const fileName = `${user.uid}_photo_${timestamp}_${i}.${fileExtension}`;
        const storageRef = ref(storage, `profile-photos/${fileName}`);

        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);
        uploadedUrls.push(downloadURL);
      }

      if (uploadedUrls.length > 0) {
        // Update Firestore with new photos
        const updatedPhotos = [...currentPhotos, ...uploadedUrls];
        await updateDoc(doc(db, "users", user.uid), {
          photos: updatedPhotos,
        });

        setUserData((prev) => ({ ...prev, photos: updatedPhotos }));
        setSuccess(`${uploadedUrls.length} photo(s) uploaded successfully!`);
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (err: any) {
      console.error("Upload error:", err);
      setError(`Failed to upload photos: ${err.message || "Unknown error"}`);
    } finally {
      setUploadingPhotos(false);
      // Reset input
      e.target.value = "";
    }
  };

  const handleDeletePhoto = async (photoUrl: string) => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const currentPhotos = userData?.photos || [];
      const updatedPhotos = currentPhotos.filter((url) => url !== photoUrl);

      await updateDoc(doc(db, "users", user.uid), {
        photos: updatedPhotos,
      });

      setUserData((prev) => ({ ...prev, photos: updatedPhotos }));
      setSuccess("Photo deleted successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError("Failed to delete photo");
      console.error(err);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/");
    } catch (err: any) {
      setError("Failed to logout");
      console.error(err);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const updateData: any = {
        name: editForm.name,
        dateOfBirth: editForm.dateOfBirth,
        gender: editForm.gender,
        bloodGroup: editForm.bloodGroup,
        requiredOrgan: editForm.requiredOrgan,
        urgencyLevel: editForm.urgencyLevel,
        phone: editForm.phone,
        currentCondition: editForm.currentCondition,
        medicalHistory: editForm.medicalHistory,
        medications: editForm.medications,
        allergies: editForm.allergies,
        hospital: editForm.hospital,
        waitingTime: editForm.waitingTime,
        story: editForm.story,
        socialMedia: {
          facebook: editForm.facebook,
          instagram: editForm.instagram,
          twitter: editForm.twitter,
        },
      };

      if (editForm.height && editForm.weight) {
        updateData.height = Number(editForm.height);
        updateData.weight = Number(editForm.weight);
        const height = Number(editForm.height) / 100;
        const weight = Number(editForm.weight);
        updateData.bmi = (weight / (height * height)).toFixed(2);
      }

      await updateDoc(doc(db, "users", user.uid), updateData);

      const updatedUserData = { ...userData, ...updateData };
      setUserData(updatedUserData);

      const isComplete =
        updatedUserData?.profilePicture &&
        editForm.story &&
        editForm.story.trim().length > 50;
      setProfileComplete(!!isComplete);

      // Fetch AI guidance after profile update if complete
      if (isComplete) {
        fetchAIGuidance(updatedUserData);
      }

      setEditDialogOpen(false);
      setSuccess("Profile updated successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError("Failed to update profile");
      console.error(err);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <LinearProgress sx={{ width: "50%" }} />
      </Box>
    );
  }

  const profileCompletionPercentage = () => {
    let completed = 0;
    const total = 3;
    if (userData?.profilePicture) completed++;
    if (userData?.story && userData.story.trim().length > 50) completed++;
    if (userData?.socialMedia) completed++;
    return (completed / total) * 100;
  };

  const getIncompleteFields = () => {
    const incomplete: Array<{
      field: string;
      label: string;
      action: () => void;
    }> = [];

    if (!userData?.profilePicture) {
      incomplete.push({
        field: "profilePicture",
        label: "Profile Picture",
        action: () => {
          document.getElementById("profile-picture-upload")?.click();
        },
      });
    }

    if (!userData?.story || userData.story.trim().length < 50) {
      incomplete.push({
        field: "story",
        label: "Your Story (minimum 50 characters)",
        action: () => setEditDialogOpen(true),
      });
    }

    if (!userData?.name) {
      incomplete.push({
        field: "name",
        label: "Full Name",
        action: () => setEditDialogOpen(true),
      });
    }

    if (!userData?.dateOfBirth) {
      incomplete.push({
        field: "dateOfBirth",
        label: "Date of Birth",
        action: () => setEditDialogOpen(true),
      });
    }

    if (!userData?.gender) {
      incomplete.push({
        field: "gender",
        label: "Gender",
        action: () => setEditDialogOpen(true),
      });
    }

    if (!userData?.bloodGroup) {
      incomplete.push({
        field: "bloodGroup",
        label: "Blood Group",
        action: () => setEditDialogOpen(true),
      });
    }

    if (!userData?.requiredOrgan) {
      incomplete.push({
        field: "requiredOrgan",
        label: "Required Organ",
        action: () => setEditDialogOpen(true),
      });
    }

    if (!userData?.urgencyLevel) {
      incomplete.push({
        field: "urgencyLevel",
        label: "Urgency Level",
        action: () => setEditDialogOpen(true),
      });
    }

    if (!userData?.phone) {
      incomplete.push({
        field: "phone",
        label: "Phone Number",
        action: () => setEditDialogOpen(true),
      });
    }

    if (!userData?.currentCondition) {
      incomplete.push({
        field: "currentCondition",
        label: "Current Medical Condition",
        action: () => setEditDialogOpen(true),
      });
    }

    if (!userData?.medicalHistory) {
      incomplete.push({
        field: "medicalHistory",
        label: "Medical History",
        action: () => setEditDialogOpen(true),
      });
    }

    if (!userData?.medications) {
      incomplete.push({
        field: "medications",
        label: "Current Medications",
        action: () => setEditDialogOpen(true),
      });
    }

    if (!userData?.allergies) {
      incomplete.push({
        field: "allergies",
        label: "Allergies",
        action: () => setEditDialogOpen(true),
      });
    }

    if (!userData?.hospital) {
      incomplete.push({
        field: "hospital",
        label: "Hospital/Medical Facility",
        action: () => setEditDialogOpen(true),
      });
    }

    if (!userData?.waitingTime) {
      incomplete.push({
        field: "waitingTime",
        label: "Waiting List Duration",
        action: () => setEditDialogOpen(true),
      });
    }

    if (!userData?.height || !userData?.weight) {
      incomplete.push({
        field: "heightWeight",
        label: "Height & Weight",
        action: () => setEditDialogOpen(true),
      });
    }

    return incomplete;
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: `linear-gradient(135deg, ${alpha(
          GRADIENT_START,
          0.05
        )} 0%, ${alpha(GRADIENT_END, 0.02)} 100%)`,
        py: 4,
      }}
    >
      <Container maxWidth="lg">
        {/* Header - Always Visible */}
        <Box mb={4}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            gap={2}
          >
            <Box>
              <Typography
                variant="h3"
                fontWeight="800"
                sx={{
                  mb: 1,
                  fontSize: { xs: "2rem", md: "2.5rem" },
                  background: `linear-gradient(135deg, ${GRADIENT_START} 0%, ${GRADIENT_END} 100%)`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Welcome, {userData?.name || "Recipient"}
              </Typography>
              <Typography variant="h6" color="text.secondary">
                {profileComplete
                  ? "Manage your profile and connect with potential donors"
                  : "Let's get your profile set up"}
              </Typography>
            </Box>
            <Stack direction="row" spacing={2} alignItems="center">
              <Button
                variant="contained"
                startIcon={<EditIcon />}
                onClick={() => setEditDialogOpen(true)}
                sx={{
                  borderRadius: 3,
                  px: 4,
                  background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                  textTransform: "none",
                  fontWeight: 700,
                  boxShadow: `0 4px 12px ${alpha(ACCENT_COLOR, 0.4)}`,
                  "&:hover": {
                    background: `linear-gradient(135deg, #1565C0, #1976D2)`,
                    boxShadow: `0 6px 16px ${alpha(ACCENT_COLOR, 0.5)}`,
                    transform: "translateY(-2px)",
                  },
                  transition: "all 0.3s ease-in-out",
                }}
              >
                Edit Profile
              </Button>
              <Button
                variant="outlined"
                startIcon={<LogoutIcon />}
                onClick={handleLogout}
                sx={{
                  borderRadius: 3,
                  px: 3,
                  borderColor: alpha(ACCENT_COLOR, 0.3),
                  color: ACCENT_COLOR,
                  textTransform: "none",
                  fontWeight: 600,
                  "&:hover": {
                    borderColor: ACCENT_COLOR,
                    backgroundColor: alpha(ACCENT_COLOR, 0.08),
                    transform: "translateY(-2px)",
                  },
                  transition: "all 0.3s ease-in-out",
                }}
              >
                Logout
              </Button>
            </Stack>
          </Stack>
        </Box>

        {/* Success/Error Messages */}
        {success && (
          <Alert
            severity="success"
            sx={{ mb: 3, borderRadius: 2 }}
            onClose={() => setSuccess("")}
          >
            {success}
          </Alert>
        )}
        {error && (
          <Alert
            severity="error"
            sx={{ mb: 3, borderRadius: 2 }}
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        {/* First-Time User Onboarding - Only show if first login and profile incomplete */}
        {isFirstLogin && !profileComplete && (
          <Card
            elevation={0}
            sx={{
              mb: 4,
              borderRadius: 4,
              border: `2px solid ${alpha(ACCENT_COLOR, 0.2)}`,
              background: `linear-gradient(135deg, ${alpha(
                ACCENT_COLOR,
                0.05
              )}, ${alpha(GRADIENT_END, 0.02)})`,
              boxShadow: `0 8px 24px ${alpha(ACCENT_COLOR, 0.1)}`,
            }}
          >
            <CardContent sx={{ p: { xs: 3, md: 5 } }}>
              <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 60,
                    height: 60,
                    borderRadius: "16px",
                    background: `linear-gradient(135deg, ${alpha(
                      ACCENT_COLOR,
                      0.1
                    )}, ${alpha(ACCENT_COLOR, 0.05)})`,
                    border: `2px solid ${alpha(ACCENT_COLOR, 0.2)}`,
                  }}
                >
                  <CheckCircleIcon sx={{ fontSize: 30, color: ACCENT_COLOR }} />
                </Box>
                <Box>
                  <Typography variant="h5" fontWeight="700" gutterBottom>
                    Complete Your Profile
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Add these details to help donors connect with you
                  </Typography>
                </Box>
              </Stack>

              <LinearProgress
                variant="determinate"
                value={profileCompletionPercentage()}
                sx={{
                  mb: 4,
                  height: 10,
                  borderRadius: 4,
                  backgroundColor: alpha(ACCENT_COLOR, 0.1),
                  "& .MuiLinearProgress-bar": {
                    background: `linear-gradient(90deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                    borderRadius: 4,
                  },
                }}
              />

              <Stack direction={{ xs: "column", md: "row" }} spacing={3}>
                {/* Profile Picture */}
                <Box sx={{ flex: { xs: 1, md: "0 0 33%" } }}>
                  <Card
                    elevation={0}
                    sx={{
                      borderRadius: 3,
                      border: `1px solid ${alpha(ACCENT_COLOR, 0.1)}`,
                      p: 3,
                      textAlign: "center",
                      background: "#fff",
                    }}
                  >
                    <Avatar
                      src={userData?.profilePicture}
                      sx={{
                        width: 120,
                        height: 120,
                        mx: "auto",
                        mb: 2,
                        border: `3px solid ${alpha(ACCENT_COLOR, 0.2)}`,
                      }}
                    >
                      {userData?.name?.charAt(0) || "R"}
                    </Avatar>
                    <input
                      accept="image/*"
                      style={{ display: "none" }}
                      id="profile-picture-upload"
                      type="file"
                      onChange={handleImageUpload}
                    />
                    <label htmlFor="profile-picture-upload">
                      <Button
                        variant="outlined"
                        component="span"
                        startIcon={<PhotoCameraIcon />}
                        disabled={uploading}
                        sx={{
                          borderRadius: 2,
                          borderColor: ACCENT_COLOR,
                          color: ACCENT_COLOR,
                          textTransform: "none",
                          "&:hover": {
                            borderColor: ACCENT_COLOR,
                            backgroundColor: alpha(ACCENT_COLOR, 0.08),
                          },
                        }}
                      >
                        {uploading
                          ? "Uploading..."
                          : userData?.profilePicture
                          ? "Change Profile Picture"
                          : "Add Profile Picture"}
                      </Button>
                    </label>
                    {userData?.profilePicture && (
                      <Chip
                        icon={<CheckCircleIcon />}
                        label="Complete"
                        color="success"
                        size="small"
                        sx={{ mt: 2 }}
                      />
                    )}
                  </Card>
                </Box>

                {/* Story */}
                <Box sx={{ flex: { xs: 1, md: "0 0 66%" } }}>
                  <Card
                    elevation={0}
                    sx={{
                      borderRadius: 3,
                      border: `1px solid ${alpha(ACCENT_COLOR, 0.1)}`,
                      p: 3,
                      background: "#fff",
                    }}
                  >
                    <Typography variant="h6" fontWeight="700" gutterBottom>
                      Your Story
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mb={2}>
                      Share your story to help donors understand your situation
                      and connect with you on a personal level.
                    </Typography>
                    {userData?.story ? (
                      <Box>
                        <Typography variant="body1" sx={{ mb: 2 }}>
                          {userData.story}
                        </Typography>
                        <Button
                          variant="outlined"
                          startIcon={<EditIcon />}
                          onClick={() => setEditDialogOpen(true)}
                          sx={{
                            borderRadius: 2,
                            borderColor: ACCENT_COLOR,
                            color: ACCENT_COLOR,
                            textTransform: "none",
                            "&:hover": {
                              borderColor: ACCENT_COLOR,
                              backgroundColor: alpha(ACCENT_COLOR, 0.08),
                            },
                          }}
                        >
                          Edit Story
                        </Button>
                      </Box>
                    ) : (
                      <Button
                        variant="contained"
                        startIcon={<EditIcon />}
                        onClick={() => setEditDialogOpen(true)}
                        sx={{
                          borderRadius: 2,
                          background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                          textTransform: "none",
                          "&:hover": {
                            background: `linear-gradient(135deg, #1565C0, #1976D2)`,
                          },
                        }}
                      >
                        Add Your Story
                      </Button>
                    )}
                    {userData?.story && userData.story.trim().length > 50 && (
                      <Chip
                        icon={<CheckCircleIcon />}
                        label="Complete"
                        color="success"
                        size="small"
                        sx={{ mt: 2, ml: 2 }}
                      />
                    )}
                  </Card>
                </Box>
              </Stack>

              {/* Dismiss Button for First-Time Users */}
              {profileComplete && (
                <Box mt={4} textAlign="center">
                  <Button
                    variant="contained"
                    onClick={markWelcomeAsSeen}
                    sx={{
                      borderRadius: 3,
                      px: 4,
                      py: 1.5,
                      background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                      textTransform: "none",
                      fontWeight: 700,
                      boxShadow: `0 4px 12px ${alpha(ACCENT_COLOR, 0.4)}`,
                      "&:hover": {
                        background: `linear-gradient(135deg, #1565C0, #1976D2)`,
                        boxShadow: `0 6px 16px ${alpha(ACCENT_COLOR, 0.5)}`,
                        transform: "translateY(-2px)",
                      },
                      transition: "all 0.3s ease-in-out",
                    }}
                  >
                    Continue to Dashboard
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        )}

        {/* Main Dashboard - Always Visible with Tabs */}
        <Box>
          <Tabs
            value={tabValue}
            onChange={(_, newValue) => setTabValue(newValue)}
            sx={{
              mb: 3,
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 600,
                fontSize: "1rem",
              },
              "& .Mui-selected": {
                color: ACCENT_COLOR,
              },
              "& .MuiTabs-indicator": {
                background: `linear-gradient(90deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                height: 3,
                borderRadius: 2,
              },
            }}
          >
            <Tab label="Dashboard" />
            <Tab label="Medical Info" />
            <Tab label="Guidance & Support" />
          </Tabs>

          {/* Dashboard Tab */}
          {tabValue === 0 && (
            <Stack spacing={3}>
              {/* Incomplete Profile Fields */}
              {getIncompleteFields().length > 0 && (
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 4,
                    border: `2px solid ${alpha("#FF9800", 0.3)}`,
                    background: `linear-gradient(135deg, ${alpha(
                      "#FF9800",
                      0.08
                    )}, ${alpha("#FF9800", 0.03)})`,
                    boxShadow: `0 4px 12px ${alpha("#FF9800", 0.1)}`,
                  }}
                >
                  <CardContent sx={{ p: 4 }}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={2}
                      mb={3}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: 50,
                          height: 50,
                          borderRadius: "12px",
                          background: `linear-gradient(135deg, ${alpha(
                            "#FF9800",
                            0.2
                          )}, ${alpha("#FF9800", 0.1)})`,
                          border: `2px solid ${alpha("#FF9800", 0.3)}`,
                        }}
                      >
                        <CheckCircleIcon
                          sx={{ fontSize: 28, color: "#FF9800" }}
                        />
                      </Box>
                      <Box>
                        <Typography variant="h5" fontWeight="700" gutterBottom>
                          Complete Your Profile
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {getIncompleteFields().length} field
                          {getIncompleteFields().length > 1 ? "s" : ""}{" "}
                          remaining
                        </Typography>
                      </Box>
                    </Stack>

                    <Stack spacing={1.5}>
                      {getIncompleteFields().map((item, index) => (
                        <Card
                          key={index}
                          elevation={0}
                          sx={{
                            borderRadius: 2,
                            border: `1px solid ${alpha("#FF9800", 0.2)}`,
                            background: "#fff",
                            p: 2,
                            transition: "all 0.2s ease-in-out",
                            "&:hover": {
                              borderColor: "#FF9800",
                              boxShadow: `0 2px 8px ${alpha("#FF9800", 0.15)}`,
                            },
                          }}
                        >
                          <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="space-between"
                          >
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={2}
                            >
                              <Box
                                sx={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: "50%",
                                  backgroundColor: "#FF9800",
                                }}
                              />
                              <Typography variant="body1" fontWeight="500">
                                {item.label}
                              </Typography>
                            </Stack>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<EditIcon />}
                              onClick={item.action}
                              sx={{
                                borderRadius: 2,
                                borderColor: "#FF9800",
                                color: "#FF9800",
                                textTransform: "none",
                                "&:hover": {
                                  borderColor: "#FF9800",
                                  backgroundColor: alpha("#FF9800", 0.08),
                                },
                              }}
                            >
                              Add
                            </Button>
                          </Stack>
                        </Card>
                      ))}
                    </Stack>

                    <Box mt={3} textAlign="center">
                      <Button
                        variant="contained"
                        startIcon={<EditIcon />}
                        onClick={() => setEditDialogOpen(true)}
                        sx={{
                          borderRadius: 3,
                          px: 4,
                          background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                          textTransform: "none",
                          fontWeight: 700,
                          boxShadow: `0 4px 12px ${alpha(ACCENT_COLOR, 0.4)}`,
                          "&:hover": {
                            background: `linear-gradient(135deg, #1565C0, #1976D2)`,
                            boxShadow: `0 6px 16px ${alpha(ACCENT_COLOR, 0.5)}`,
                            transform: "translateY(-2px)",
                          },
                          transition: "all 0.3s ease-in-out",
                        }}
                      >
                        Edit All Fields
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              )}

              {/* Quick Stats Cards */}
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <Card
                  elevation={0}
                  sx={{
                    flex: 1,
                    borderRadius: 3,
                    border: `1px solid ${alpha(ACCENT_COLOR, 0.1)}`,
                    background: "#fff",
                    p: 3,
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        background: `linear-gradient(135deg, ${alpha(
                          ACCENT_COLOR,
                          0.1
                        )}, ${alpha(ACCENT_COLOR, 0.05)})`,
                      }}
                    >
                      <AddPhotoAlternateIcon
                        sx={{ fontSize: 32, color: ACCENT_COLOR }}
                      />
                    </Box>
                    <Box>
                      <Typography variant="h4" fontWeight="700">
                        {userData?.photos?.length || 0}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Photos in Gallery
                      </Typography>
                    </Box>
                  </Stack>
                </Card>

                <Card
                  elevation={0}
                  sx={{
                    flex: 1,
                    borderRadius: 3,
                    border: `1px solid ${alpha("#E91E63", 0.1)}`,
                    background: "#fff",
                    p: 3,
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        background: `linear-gradient(135deg, ${alpha(
                          "#E91E63",
                          0.1
                        )}, ${alpha("#E91E63", 0.05)})`,
                      }}
                    >
                      <LocalHospitalIcon
                        sx={{ fontSize: 32, color: "#E91E63" }}
                      />
                    </Box>
                    <Box>
                      <Typography variant="h4" fontWeight="700">
                        {userData?.urgencyLevel?.includes("Critical")
                          ? "Critical"
                          : userData?.urgencyLevel?.includes("High")
                          ? "High"
                          : "Moderate"}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Urgency Level
                      </Typography>
                    </Box>
                  </Stack>
                </Card>

                <Card
                  elevation={0}
                  sx={{
                    flex: 1,
                    borderRadius: 3,
                    border: `1px solid ${alpha("#FF9800", 0.1)}`,
                    background: "#fff",
                    p: 3,
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        background: `linear-gradient(135deg, ${alpha(
                          "#FF9800",
                          0.1
                        )}, ${alpha("#FF9800", 0.05)})`,
                      }}
                    >
                      <CheckCircleIcon
                        sx={{ fontSize: 32, color: "#FF9800" }}
                      />
                    </Box>
                    <Box>
                      <Typography variant="h4" fontWeight="700">
                        {profileComplete
                          ? "100%"
                          : `${Math.round(profileCompletionPercentage())}%`}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Profile Complete
                      </Typography>
                    </Box>
                  </Stack>
                </Card>
              </Stack>

              {/* Main Content Grid */}
              <Stack direction={{ xs: "column", lg: "row" }} spacing={3}>
                {/* Left Column - Profile Card */}
                <Box sx={{ flex: { xs: 1, lg: "0 0 35%" } }}>
                  <Card
                    elevation={0}
                    sx={{
                      borderRadius: 4,
                      border: `1px solid ${alpha(ACCENT_COLOR, 0.1)}`,
                      background: "#fff",
                      position: "sticky",
                      top: 20,
                    }}
                  >
                    <CardContent sx={{ p: 4, textAlign: "center" }}>
                      <Box
                        sx={{
                          position: "relative",
                          display: "inline-block",
                          mb: 3,
                        }}
                      >
                        <Avatar
                          src={userData?.profilePicture}
                          sx={{
                            width: 150,
                            height: 150,
                            mx: "auto",
                            border: `4px solid ${alpha(ACCENT_COLOR, 0.2)}`,
                          }}
                        >
                          {userData?.name?.charAt(0) || "R"}
                        </Avatar>
                        <input
                          accept="image/*"
                          style={{ display: "none" }}
                          id="profile-picture-edit-upload"
                          type="file"
                          onChange={handleImageUpload}
                        />
                        <label htmlFor="profile-picture-edit-upload">
                          <IconButton
                            component="span"
                            sx={{
                              position: "absolute",
                              bottom: 0,
                              right: 0,
                              backgroundColor: ACCENT_COLOR,
                              color: "#fff",
                              "&:hover": {
                                backgroundColor: GRADIENT_END,
                              },
                              boxShadow: `0 2px 8px ${alpha(
                                ACCENT_COLOR,
                                0.3
                              )}`,
                            }}
                            size="small"
                            disabled={uploading}
                          >
                            <PhotoCameraIcon fontSize="small" />
                          </IconButton>
                        </label>
                      </Box>
                      <Typography variant="h5" fontWeight="700" gutterBottom>
                        {userData?.name || "Recipient"}
                      </Typography>
                      <Chip
                        label={userData?.requiredOrgan || "Organ Recipient"}
                        sx={{
                          mb: 3,
                          backgroundColor: alpha("#E91E63", 0.1),
                          color: "#E91E63",
                          fontWeight: 600,
                        }}
                      />

                      <Stack spacing={2} textAlign="left">
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Blood Group
                          </Typography>
                          <Typography variant="h6" fontWeight="600">
                            {userData?.bloodGroup || "N/A"}
                          </Typography>
                        </Box>
                        <Divider />
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Urgency Level
                          </Typography>
                          <Typography variant="h6" fontWeight="600">
                            {userData?.urgencyLevel || "N/A"}
                          </Typography>
                        </Box>
                        <Divider />
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Hospital
                          </Typography>
                          <Typography variant="body1" fontWeight="500">
                            {userData?.hospital || "N/A"}
                          </Typography>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Box>

                {/* Right Column - Story and Contact */}
                <Box sx={{ flex: { xs: 1, lg: "0 0 65%" } }}>
                  <Stack spacing={3}>
                    {/* Your Story */}
                    {userData?.story ? (
                      <Card
                        elevation={0}
                        sx={{
                          borderRadius: 4,
                          border: `1px solid ${alpha(ACCENT_COLOR, 0.1)}`,
                          background: "#fff",
                        }}
                      >
                        <CardContent sx={{ p: 4 }}>
                          <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="space-between"
                            mb={3}
                          >
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={2}
                            >
                              <FavoriteIcon
                                sx={{ fontSize: 32, color: "#E91E63" }}
                              />
                              <Typography variant="h5" fontWeight="700">
                                Your Story
                              </Typography>
                            </Stack>
                            <Button
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() => setEditDialogOpen(true)}
                              sx={{ textTransform: "none" }}
                            >
                              Edit
                            </Button>
                          </Stack>
                          <Typography variant="body1" sx={{ lineHeight: 1.8 }}>
                            {userData.story}
                          </Typography>
                        </CardContent>
                      </Card>
                    ) : (
                      <Card
                        elevation={0}
                        sx={{
                          borderRadius: 4,
                          border: `2px dashed ${alpha(ACCENT_COLOR, 0.3)}`,
                          background: alpha(ACCENT_COLOR, 0.02),
                          p: 4,
                          textAlign: "center",
                        }}
                      >
                        <FavoriteIcon
                          sx={{ fontSize: 48, color: ACCENT_COLOR, mb: 2 }}
                        />
                        <Typography variant="h6" fontWeight="600" mb={1}>
                          Share Your Story
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          mb={3}
                        >
                          Help donors connect with you on a personal level
                        </Typography>
                        <Button
                          variant="contained"
                          startIcon={<EditIcon />}
                          onClick={() => setEditDialogOpen(true)}
                          sx={{
                            borderRadius: 2,
                            background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                            textTransform: "none",
                          }}
                        >
                          Add Your Story
                        </Button>
                      </Card>
                    )}

                    {/* Contact Information */}
                    <Card
                      elevation={0}
                      sx={{
                        borderRadius: 4,
                        border: `1px solid ${alpha(ACCENT_COLOR, 0.1)}`,
                        background: "#fff",
                      }}
                    >
                      <CardContent sx={{ p: 4 }}>
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={2}
                          mb={3}
                        >
                          <PhoneIcon
                            sx={{ fontSize: 32, color: ACCENT_COLOR }}
                          />
                          <Typography variant="h5" fontWeight="700">
                            Contact Information
                          </Typography>
                        </Stack>
                        <Stack spacing={2}>
                          <Box>
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={2}
                            >
                              <PhoneIcon sx={{ color: "text.secondary" }} />
                              <Typography variant="body1">
                                {userData?.phone || "Not provided"}
                              </Typography>
                            </Stack>
                          </Box>
                          <Box>
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={2}
                            >
                              <EmailIcon sx={{ color: "text.secondary" }} />
                              <Typography variant="body1">
                                {auth.currentUser?.email || "N/A"}
                              </Typography>
                            </Stack>
                          </Box>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Stack>
                </Box>
              </Stack>

              {/* Photo Gallery Section */}
              <Card
                elevation={0}
                sx={{
                  borderRadius: 4,
                  border: `1px solid ${alpha(ACCENT_COLOR, 0.1)}`,
                  background: "#fff",
                  boxShadow: `0 2px 8px ${alpha(ACCENT_COLOR, 0.05)}`,
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    mb={3}
                  >
                    <Stack direction="row" alignItems="center" spacing={2}>
                      <AddPhotoAlternateIcon
                        sx={{ fontSize: 32, color: ACCENT_COLOR }}
                      />
                      <Box>
                        <Typography variant="h5" fontWeight="700">
                          Photo Gallery
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Upload additional photos to share more about yourself
                        </Typography>
                      </Box>
                    </Stack>
                    <input
                      accept="image/*"
                      style={{ display: "none" }}
                      id="multiple-photo-upload"
                      multiple
                      type="file"
                      onChange={handleMultiplePhotoUpload}
                      disabled={uploadingPhotos}
                    />
                    <label htmlFor="multiple-photo-upload">
                      <Button
                        variant="contained"
                        component="span"
                        startIcon={<AddPhotoAlternateIcon />}
                        disabled={uploadingPhotos}
                        sx={{
                          borderRadius: 2,
                          background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                          textTransform: "none",
                          "&:hover": {
                            background: `linear-gradient(135deg, #1565C0, #1976D2)`,
                          },
                        }}
                      >
                        {uploadingPhotos ? "Uploading..." : "Add Photos"}
                      </Button>
                    </label>
                  </Stack>

                  {uploadingPhotos && (
                    <Box mb={2}>
                      <LinearProgress
                        sx={{
                          height: 6,
                          borderRadius: 3,
                          background: alpha(ACCENT_COLOR, 0.1),
                          "& .MuiLinearProgress-bar": {
                            background: `linear-gradient(90deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                          },
                        }}
                      />
                    </Box>
                  )}

                  {userData?.photos && userData.photos.length > 0 ? (
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: {
                          xs: "repeat(2, 1fr)",
                          sm: "repeat(3, 1fr)",
                          md: "repeat(4, 1fr)",
                        },
                        gap: 2,
                      }}
                    >
                      {userData.photos.map((photoUrl, index) => (
                        <Card
                          key={index}
                          elevation={0}
                          sx={{
                            position: "relative",
                            borderRadius: 2,
                            overflow: "hidden",
                            border: `1px solid ${alpha(ACCENT_COLOR, 0.1)}`,
                            aspectRatio: "1",
                            transition: "all 0.2s ease-in-out",
                            "&:hover": {
                              transform: "scale(1.02)",
                              boxShadow: `0 4px 12px ${alpha(
                                ACCENT_COLOR,
                                0.2
                              )}`,
                              "& .delete-button": {
                                opacity: 1,
                              },
                            },
                          }}
                        >
                          <Box
                            component="img"
                            src={photoUrl}
                            alt={`Photo ${index + 1}`}
                            sx={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                            }}
                          />
                          <IconButton
                            className="delete-button"
                            onClick={() => handleDeletePhoto(photoUrl)}
                            sx={{
                              position: "absolute",
                              top: 8,
                              right: 8,
                              backgroundColor: alpha("#f44336", 0.9),
                              color: "#fff",
                              opacity: 0,
                              transition: "opacity 0.2s ease-in-out",
                              "&:hover": {
                                backgroundColor: "#f44336",
                              },
                            }}
                            size="small"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Card>
                      ))}
                    </Box>
                  ) : (
                    <Box
                      textAlign="center"
                      py={6}
                      sx={{
                        border: `2px dashed ${alpha(ACCENT_COLOR, 0.3)}`,
                        borderRadius: 3,
                        background: alpha(ACCENT_COLOR, 0.02),
                      }}
                    >
                      <AddPhotoAlternateIcon
                        sx={{ fontSize: 64, color: "text.secondary", mb: 2 }}
                      />
                      <Typography
                        variant="h6"
                        color="text.secondary"
                        gutterBottom
                      >
                        No Photos Yet
                      </Typography>
                      <Typography variant="body2" color="text.secondary" mb={2}>
                        Add photos to share more about yourself with potential
                        donors
                      </Typography>
                      <label htmlFor="multiple-photo-upload">
                        <Button
                          variant="outlined"
                          component="span"
                          startIcon={<AddPhotoAlternateIcon />}
                          sx={{
                            borderRadius: 2,
                            borderColor: ACCENT_COLOR,
                            color: ACCENT_COLOR,
                            textTransform: "none",
                            "&:hover": {
                              borderColor: ACCENT_COLOR,
                              backgroundColor: alpha(ACCENT_COLOR, 0.08),
                            },
                          }}
                        >
                          Upload Your First Photo
                        </Button>
                      </label>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Stack>
          )}

          {/* Medical Info Tab */}
          {tabValue === 1 && (
            <Card
              elevation={0}
              sx={{
                borderRadius: 4,
                border: `1px solid ${alpha(ACCENT_COLOR, 0.1)}`,
                background: "#fff",
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                  <LocalHospitalIcon
                    sx={{ fontSize: 32, color: ACCENT_COLOR }}
                  />
                  <Typography variant="h5" fontWeight="700">
                    Medical Information
                  </Typography>
                </Stack>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={3}
                  flexWrap="wrap"
                >
                  <Box sx={{ flex: { xs: 1, sm: "0 0 48%" } }}>
                    <Typography variant="body2" color="text.secondary">
                      Current Condition
                    </Typography>
                    <Typography variant="body1" fontWeight="500">
                      {userData?.currentCondition || "N/A"}
                    </Typography>
                  </Box>
                  <Box sx={{ flex: { xs: 1, sm: "0 0 48%" } }}>
                    <Typography variant="body2" color="text.secondary">
                      Medical History
                    </Typography>
                    <Typography variant="body1" fontWeight="500">
                      {userData?.medicalHistory || "N/A"}
                    </Typography>
                  </Box>
                  <Box sx={{ flex: { xs: 1, sm: "0 0 48%" } }}>
                    <Typography variant="body2" color="text.secondary">
                      Current Medications
                    </Typography>
                    <Typography variant="body1" fontWeight="500">
                      {userData?.medications || "N/A"}
                    </Typography>
                  </Box>
                  <Box sx={{ flex: { xs: 1, sm: "0 0 48%" } }}>
                    <Typography variant="body2" color="text.secondary">
                      Allergies
                    </Typography>
                    <Typography variant="body1" fontWeight="500">
                      {userData?.allergies || "None"}
                    </Typography>
                  </Box>
                  {userData?.height && userData?.weight && (
                    <>
                      <Box sx={{ flex: { xs: 1, sm: "0 0 48%" } }}>
                        <Typography variant="body2" color="text.secondary">
                          Height
                        </Typography>
                        <Typography variant="body1" fontWeight="500">
                          {userData.height} cm
                        </Typography>
                      </Box>
                      <Box sx={{ flex: { xs: 1, sm: "0 0 48%" } }}>
                        <Typography variant="body2" color="text.secondary">
                          Weight
                        </Typography>
                        <Typography variant="body1" fontWeight="500">
                          {userData.weight} kg
                        </Typography>
                      </Box>
                      {userData.bmi && (
                        <Box sx={{ flex: { xs: 1, sm: "0 0 48%" } }}>
                          <Typography variant="body2" color="text.secondary">
                            BMI
                          </Typography>
                          <Typography variant="body1" fontWeight="500">
                            {userData.bmi}
                          </Typography>
                        </Box>
                      )}
                    </>
                  )}
                  {userData?.waitingTime && (
                    <Box sx={{ flex: { xs: 1, sm: "0 0 48%" } }}>
                      <Typography variant="body2" color="text.secondary">
                        Waiting List Duration
                      </Typography>
                      <Typography variant="body1" fontWeight="500">
                        {userData.waitingTime}
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </CardContent>
            </Card>
          )}

          {/* Guidance & Support Tab */}
          {tabValue === 2 && (
            <Card
              elevation={0}
              sx={{
                borderRadius: 4,
                border: `2px solid ${alpha(ACCENT_COLOR, 0.2)}`,
                background: `linear-gradient(135deg, ${alpha(
                  GRADIENT_START,
                  0.08
                )}, ${alpha(GRADIENT_END, 0.05)})`,
                boxShadow: `0 8px 24px ${alpha(ACCENT_COLOR, 0.15)}`,
              }}
            >
              <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 60,
                      height: 60,
                      borderRadius: "16px",
                      background: `linear-gradient(135deg, ${alpha(
                        "#FF9800",
                        0.15
                      )}, ${alpha("#FF9800", 0.08)})`,
                      border: `2px solid ${alpha("#FF9800", 0.3)}`,
                    }}
                  >
                    <PsychologyIcon sx={{ fontSize: 30, color: "#FF9800" }} />
                  </Box>
                  <Box>
                    <Typography variant="h5" fontWeight="700" gutterBottom>
                      Personalized Guidance & Support
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      AI-powered insights to help you on your journey
                    </Typography>
                  </Box>
                </Stack>

                {loadingGuidance ? (
                  <Box sx={{ py: 4 }}>
                    <LinearProgress sx={{ borderRadius: 2 }} />
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      mt={2}
                      textAlign="center"
                    >
                      Analyzing your profile...
                    </Typography>
                  </Box>
                ) : aiGuidance ? (
                  <Stack spacing={3}>
                    {/* Encouragement Message */}
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 3,
                        background: `linear-gradient(135deg, ${alpha(
                          GRADIENT_START,
                          0.1
                        )}, ${alpha(GRADIENT_END, 0.05)})`,
                        border: `1px solid ${alpha(ACCENT_COLOR, 0.2)}`,
                      }}
                    >
                      <Typography
                        variant="body1"
                        sx={{ lineHeight: 1.8, fontStyle: "italic" }}
                      >
                        {aiGuidance.encouragement}
                      </Typography>
                    </Box>

                    {/* Insights */}
                    {aiGuidance.insights.length > 0 && (
                      <Box>
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1}
                          mb={2}
                        >
                          <LightbulbIcon
                            sx={{ color: "#FF9800", fontSize: 24 }}
                          />
                          <Typography variant="h6" fontWeight="700">
                            Key Insights
                          </Typography>
                        </Stack>
                        <Stack spacing={1.5}>
                          {aiGuidance.insights.map((insight, index) => (
                            <Box
                              key={index}
                              sx={{
                                p: 2,
                                borderRadius: 2,
                                backgroundColor: alpha("#FF9800", 0.05),
                                borderLeft: `3px solid #FF9800`,
                              }}
                            >
                              <Typography variant="body2">{insight}</Typography>
                            </Box>
                          ))}
                        </Stack>
                      </Box>
                    )}

                    {/* Recommendations */}
                    {aiGuidance.recommendations.length > 0 && (
                      <Box>
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1}
                          mb={2}
                        >
                          <CheckCircleIcon
                            sx={{ color: ACCENT_COLOR, fontSize: 24 }}
                          />
                          <Typography variant="h6" fontWeight="700">
                            Recommendations
                          </Typography>
                        </Stack>
                        <Stack spacing={1.5}>
                          {aiGuidance.recommendations.map((rec, index) => (
                            <Box
                              key={index}
                              sx={{
                                p: 2,
                                borderRadius: 2,
                                backgroundColor: alpha(ACCENT_COLOR, 0.05),
                                borderLeft: `3px solid ${ACCENT_COLOR}`,
                              }}
                            >
                              <Typography variant="body2">• {rec}</Typography>
                            </Box>
                          ))}
                        </Stack>
                      </Box>
                    )}

                    {/* Action Items */}
                    {aiGuidance.actionItems.length > 0 && (
                      <Box>
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1}
                          mb={2}
                        >
                          <LocalHospitalIcon
                            sx={{ color: "#E91E63", fontSize: 24 }}
                          />
                          <Typography variant="h6" fontWeight="700">
                            Action Items
                          </Typography>
                        </Stack>
                        <Stack spacing={1.5}>
                          {aiGuidance.actionItems.map((action, index) => (
                            <Box
                              key={index}
                              sx={{
                                p: 2,
                                borderRadius: 2,
                                backgroundColor: alpha("#E91E63", 0.05),
                                borderLeft: `3px solid #E91E63`,
                              }}
                            >
                              <Typography variant="body2">
                                ✓ {action}
                              </Typography>
                            </Box>
                          ))}
                        </Stack>
                      </Box>
                    )}
                  </Stack>
                ) : (
                  <Box textAlign="center" py={4}>
                    <PsychologyIcon
                      sx={{ fontSize: 64, color: "text.secondary", mb: 2 }}
                    />
                    <Typography
                      variant="h6"
                      color="text.secondary"
                      gutterBottom
                    >
                      Complete your profile to receive personalized guidance
                    </Typography>
                    <Button
                      variant="contained"
                      onClick={() => setEditDialogOpen(true)}
                      sx={{
                        mt: 2,
                        borderRadius: 2,
                        background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                        textTransform: "none",
                      }}
                    >
                      Complete Profile
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          )}
        </Box>

        {/* Edit Profile Dialog */}
        <Dialog
          open={editDialogOpen}
          onClose={() => setEditDialogOpen(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 4,
              maxHeight: "90vh",
            },
          }}
        >
          <DialogTitle>
            <Typography
              variant="h5"
              fontWeight="700"
              sx={{
                background: `linear-gradient(135deg, ${GRADIENT_START} 0%, ${GRADIENT_END} 100%)`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Edit Profile
            </Typography>
          </DialogTitle>
          <DialogContent sx={{ overflowY: "auto" }}>
            <Stack spacing={3} sx={{ mt: 1 }}>
              {/* Basic Information */}
              <Divider>
                <Typography
                  variant="body2"
                  fontWeight="600"
                  color="text.secondary"
                >
                  Basic Information
                </Typography>
              </Divider>

              <TextField
                label="Full Name"
                fullWidth
                value={editForm.name}
                onChange={(e) =>
                  setEditForm({ ...editForm, name: e.target.value })
                }
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              />

              <TextField
                label="Date of Birth"
                type="date"
                fullWidth
                value={editForm.dateOfBirth}
                onChange={(e) =>
                  setEditForm({ ...editForm, dateOfBirth: e.target.value })
                }
                InputLabelProps={{ shrink: true }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              />

              <FormControl
                fullWidth
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              >
                <InputLabel>Gender</InputLabel>
                <Select
                  value={editForm.gender}
                  onChange={(e) =>
                    setEditForm({ ...editForm, gender: e.target.value })
                  }
                  label="Gender"
                >
                  <MenuItem value="Male">Male</MenuItem>
                  <MenuItem value="Female">Female</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                  <MenuItem value="Prefer not to say">
                    Prefer not to say
                  </MenuItem>
                </Select>
              </FormControl>

              <FormControl
                fullWidth
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              >
                <InputLabel>Blood Group</InputLabel>
                <Select
                  value={editForm.bloodGroup}
                  onChange={(e) =>
                    setEditForm({ ...editForm, bloodGroup: e.target.value })
                  }
                  label="Blood Group"
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <MenuItem key={bg} value={bg}>
                      {bg}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                label="Phone Number"
                type="tel"
                fullWidth
                value={editForm.phone}
                onChange={(e) =>
                  setEditForm({ ...editForm, phone: e.target.value })
                }
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              />

              {/* Medical Information */}
              <Divider sx={{ mt: 2 }}>
                <Typography
                  variant="body2"
                  fontWeight="600"
                  color="text.secondary"
                >
                  Medical Information
                </Typography>
              </Divider>

              <FormControl
                fullWidth
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              >
                <InputLabel>Required Organ</InputLabel>
                <Select
                  value={editForm.requiredOrgan}
                  onChange={(e) =>
                    setEditForm({ ...editForm, requiredOrgan: e.target.value })
                  }
                  label="Required Organ"
                >
                  {ORGANS.map((organ) => (
                    <MenuItem key={organ} value={organ}>
                      {organ}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl
                fullWidth
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              >
                <InputLabel>Urgency Level</InputLabel>
                <Select
                  value={editForm.urgencyLevel}
                  onChange={(e) =>
                    setEditForm({ ...editForm, urgencyLevel: e.target.value })
                  }
                  label="Urgency Level"
                >
                  {URGENCY_LEVELS.map((level) => (
                    <MenuItem key={level} value={level}>
                      {level}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl
                fullWidth
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              >
                <InputLabel>Current Medical Condition</InputLabel>
                <Select
                  value={editForm.currentCondition}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      currentCondition: e.target.value,
                    })
                  }
                  label="Current Medical Condition"
                >
                  {CURRENT_MEDICAL_CONDITIONS.map((condition) => (
                    <MenuItem key={condition} value={condition}>
                      {condition}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl
                fullWidth
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              >
                <InputLabel>Medical History</InputLabel>
                <Select
                  value={editForm.medicalHistory}
                  onChange={(e) =>
                    setEditForm({ ...editForm, medicalHistory: e.target.value })
                  }
                  label="Medical History"
                >
                  {MEDICAL_HISTORY_OPTIONS.map((history) => (
                    <MenuItem key={history} value={history}>
                      {history}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl
                fullWidth
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              >
                <InputLabel>Current Medications</InputLabel>
                <Select
                  value={editForm.medications}
                  onChange={(e) =>
                    setEditForm({ ...editForm, medications: e.target.value })
                  }
                  label="Current Medications"
                >
                  {MEDICATIONS.map((med) => (
                    <MenuItem key={med} value={med}>
                      {med}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl
                fullWidth
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              >
                <InputLabel>Allergies</InputLabel>
                <Select
                  value={editForm.allergies}
                  onChange={(e) =>
                    setEditForm({ ...editForm, allergies: e.target.value })
                  }
                  label="Allergies"
                >
                  {ALLERGIES_OPTIONS.map((allergy) => (
                    <MenuItem key={allergy} value={allergy}>
                      {allergy}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                label="Hospital/Medical Facility"
                fullWidth
                value={editForm.hospital}
                onChange={(e) =>
                  setEditForm({ ...editForm, hospital: e.target.value })
                }
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              />

              <FormControl
                fullWidth
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              >
                <InputLabel>Waiting List Duration</InputLabel>
                <Select
                  value={editForm.waitingTime}
                  onChange={(e) =>
                    setEditForm({ ...editForm, waitingTime: e.target.value })
                  }
                  label="Waiting List Duration"
                >
                  {WAITING_LIST_DURATION.map((duration) => (
                    <MenuItem key={duration} value={duration}>
                      {duration}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Stack direction="row" spacing={2}>
                <TextField
                  label="Height (cm)"
                  type="number"
                  fullWidth
                  value={editForm.height}
                  onChange={(e) =>
                    setEditForm({ ...editForm, height: e.target.value })
                  }
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      backgroundColor: alpha(ACCENT_COLOR, 0.02),
                      transition: "all 0.2s ease-in-out",
                      "&:hover": {
                        backgroundColor: alpha(ACCENT_COLOR, 0.04),
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderColor: ACCENT_COLOR,
                        },
                      },
                      "&.Mui-focused": {
                        backgroundColor: "#fff",
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderWidth: 2,
                          borderColor: ACCENT_COLOR,
                        },
                      },
                    },
                    "& .MuiInputLabel-root": {
                      fontWeight: 500,
                      "&.Mui-focused": {
                        color: ACCENT_COLOR,
                      },
                    },
                  }}
                />
                <TextField
                  label="Weight (kg)"
                  type="number"
                  fullWidth
                  value={editForm.weight}
                  onChange={(e) =>
                    setEditForm({ ...editForm, weight: e.target.value })
                  }
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      backgroundColor: alpha(ACCENT_COLOR, 0.02),
                      transition: "all 0.2s ease-in-out",
                      "&:hover": {
                        backgroundColor: alpha(ACCENT_COLOR, 0.04),
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderColor: ACCENT_COLOR,
                        },
                      },
                      "&.Mui-focused": {
                        backgroundColor: "#fff",
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderWidth: 2,
                          borderColor: ACCENT_COLOR,
                        },
                      },
                    },
                    "& .MuiInputLabel-root": {
                      fontWeight: 500,
                      "&.Mui-focused": {
                        color: ACCENT_COLOR,
                      },
                    },
                  }}
                />
              </Stack>

              {/* Story and Social Media */}
              <Divider sx={{ mt: 2 }}>
                <Typography
                  variant="body2"
                  fontWeight="600"
                  color="text.secondary"
                >
                  Personal Information
                </Typography>
              </Divider>

              <TextField
                label="Your Story"
                multiline
                rows={6}
                fullWidth
                value={editForm.story}
                onChange={(e) =>
                  setEditForm({ ...editForm, story: e.target.value })
                }
                helperText="Share your story to help donors connect with you (minimum 50 characters)"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              />

              <Divider>
                <Typography variant="body2" color="text.secondary">
                  Social Media (Optional)
                </Typography>
              </Divider>

              <TextField
                label="Facebook"
                fullWidth
                value={editForm.facebook}
                onChange={(e) =>
                  setEditForm({ ...editForm, facebook: e.target.value })
                }
                placeholder="https://facebook.com/yourprofile"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              />
              <TextField
                label="Instagram"
                fullWidth
                value={editForm.instagram}
                onChange={(e) =>
                  setEditForm({ ...editForm, instagram: e.target.value })
                }
                placeholder="https://instagram.com/yourprofile"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              />
              <TextField
                label="Twitter"
                fullWidth
                value={editForm.twitter}
                onChange={(e) =>
                  setEditForm({ ...editForm, twitter: e.target.value })
                }
                placeholder="https://twitter.com/yourprofile"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: alpha(ACCENT_COLOR, 0.02),
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.04),
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: ACCENT_COLOR,
                      },
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: 2,
                        borderColor: ACCENT_COLOR,
                      },
                    },
                  },
                  "& .MuiInputLabel-root": {
                    fontWeight: 500,
                    "&.Mui-focused": {
                      color: ACCENT_COLOR,
                    },
                  },
                }}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button
              onClick={() => setEditDialogOpen(false)}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                color: "text.secondary",
                borderRadius: 2,
                px: 3,
                "&:hover": {
                  backgroundColor: alpha(ACCENT_COLOR, 0.08),
                },
              }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSaveProfile}
              sx={{
                borderRadius: 3,
                px: 4,
                py: 1.2,
                background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                textTransform: "none",
                fontWeight: 700,
                boxShadow: `0 4px 12px ${alpha(ACCENT_COLOR, 0.4)}`,
                "&:hover": {
                  background: `linear-gradient(135deg, #1565C0, #1976D2)`,
                  boxShadow: `0 6px 16px ${alpha(ACCENT_COLOR, 0.5)}`,
                  transform: "translateY(-2px)",
                },
                transition: "all 0.3s ease-in-out",
              }}
            >
              Save Changes
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default RecipientDashboard;
