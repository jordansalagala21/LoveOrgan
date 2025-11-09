import React, { useState, useEffect } from "react";
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Stack,
  Avatar,
  Chip,
  Divider,
  alpha,
  LinearProgress,
  Alert,
  IconButton,
  Collapse,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
  FormHelperText,
} from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import LogoutIcon from "@mui/icons-material/Logout";
import PeopleIcon from "@mui/icons-material/People";
import EditIcon from "@mui/icons-material/Edit";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import CelebrationIcon from "@mui/icons-material/Celebration";
import { auth, db, storage } from "../firebase";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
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
const MEDICAL_CONDITIONS = [
  "None",
  "Diabetes",
  "Hypertension (High Blood Pressure)",
  "Heart Disease",
  "Kidney Disease",
  "Liver Disease",
  "Asthma",
  "COPD",
  "Cancer (in remission)",
  "HIV/AIDS",
  "Hepatitis B",
  "Hepatitis C",
  "Autoimmune Disorders",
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
const SURGERIES = [
  "None",
  "Appendectomy",
  "Gallbladder Removal",
  "Hernia Repair",
  "C-Section",
  "Joint Replacement",
  "Cardiac Surgery",
  "Abdominal Surgery",
  "Other",
];

interface DonorData {
  name?: string;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  phone?: string;
  height?: number;
  weight?: number;
  bmi?: number;
  organs?: string[];
  medicalConditions?: string;
  medications?: string;
  surgeries?: string;
  lifestyle?: string;
  emergencyContactName?: string;
  profilePicture?: string;
  [key: string]: any;
}

interface RecipientData {
  id: string;
  name?: string;
  bloodGroup?: string;
  requiredOrgan?: string;
  urgencyLevel?: string;
  currentCondition?: string;
  hospital?: string;
  waitingTime?: string;
  story?: string;
  profilePicture?: string;
  phone?: string;
  email?: string;
  height?: number;
  weight?: number;
  bmi?: number;
  medicalHistory?: string;
  medications?: string;
  allergies?: string;
  photos?: string[];
  compatibility?: number;
}

const DonorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [donorData, setDonorData] = useState<DonorData | null>(null);
  const [recipients, setRecipients] = useState<RecipientData[]>([]);
  const [otherRecipients, setOtherRecipients] = useState<RecipientData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    dateOfBirth: "",
    gender: "",
    bloodGroup: "",
    phone: "",
    height: "",
    weight: "",
    organs: [] as string[],
    medicalConditions: "",
    medications: "",
    surgeries: "",
    lifestyle: "",
    emergencyContactName: "",
  });

  useEffect(() => {
    fetchDonorData();
  }, []);

  useEffect(() => {
    if (donorData) {
      findCompatibleRecipients();
    }
  }, [donorData]);

  const fetchDonorData = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        navigate("/login");
        return;
      }

      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data() as DonorData;
        setDonorData(data);

        // Initialize edit form
        setEditForm({
          name: data.name || "",
          dateOfBirth: data.dateOfBirth || "",
          gender: data.gender || "",
          bloodGroup: data.bloodGroup || "",
          phone: data.phone || "",
          height: data.height?.toString() || "",
          weight: data.weight?.toString() || "",
          organs: data.organs || [],
          medicalConditions: data.medicalConditions || "",
          medications: data.medications || "",
          surgeries: data.surgeries || "",
          lifestyle: data.lifestyle || "",
          emergencyContactName: data.emergencyContactName || "",
        });
      }
    } catch (err: any) {
      setError("Failed to load donor data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const checkBloodCompatibility = (
    donorBlood: string | undefined,
    recipientBlood: string | undefined
  ): number => {
    if (!donorBlood || !recipientBlood) return 0;

    // Perfect match
    if (donorBlood === recipientBlood) return 100;

    // Universal donor (O-) can donate to everyone
    if (donorBlood === "O-") return 90;

    // O+ can donate to all positive types
    if (donorBlood === "O+") {
      if (recipientBlood.includes("+")) return 85;
      return 0;
    }

    // A- can donate to A+ and A-
    if (donorBlood === "A-") {
      if (recipientBlood.startsWith("A")) return 80;
      return 0;
    }

    // A+ can donate to A+ and AB+
    if (donorBlood === "A+") {
      if (recipientBlood === "A+" || recipientBlood === "AB+") return 75;
      return 0;
    }

    // B- can donate to B+ and B-
    if (donorBlood === "B-") {
      if (recipientBlood.startsWith("B")) return 80;
      return 0;
    }

    // B+ can donate to B+ and AB+
    if (donorBlood === "B+") {
      if (recipientBlood === "B+" || recipientBlood === "AB+") return 75;
      return 0;
    }

    // AB- can donate to AB+ and AB-
    if (donorBlood === "AB-") {
      if (recipientBlood.startsWith("AB")) return 70;
      return 0;
    }

    // AB+ can only donate to AB+
    if (donorBlood === "AB+") {
      if (recipientBlood === "AB+") return 70;
      return 0;
    }

    return 0;
  };

  const findCompatibleRecipients = async () => {
    try {
      const recipientsQuery = query(
        collection(db, "users"),
        where("role", "==", "recipient")
      );

      const querySnapshot = await getDocs(recipientsQuery);
      const compatibleRecipients: RecipientData[] = [];
      const otherRecipientsList: RecipientData[] = [];

      querySnapshot.forEach((doc) => {
        const recipientData = doc.data();
        const requiredOrgan = recipientData.requiredOrgan;
        let isCompatible = false;

        // Check if donor has the required organ
        if (
          donorData?.organs &&
          donorData.organs.length > 0 &&
          requiredOrgan &&
          donorData.organs.includes(requiredOrgan)
        ) {
          // Calculate blood compatibility
          const compatibility = checkBloodCompatibility(
            donorData.bloodGroup,
            recipientData.bloodGroup
          );

          if (compatibility > 0) {
            compatibleRecipients.push({
              id: doc.id,
              ...recipientData,
              compatibility,
            });
            isCompatible = true;
          }
        }

        // If not compatible, add to other recipients list
        if (!isCompatible && requiredOrgan) {
          otherRecipientsList.push({
            id: doc.id,
            ...recipientData,
            compatibility: 0,
          });
        }
      });

      // Sort compatible recipients by compatibility (highest first) and urgency
      compatibleRecipients.sort((a, b) => {
        // First sort by compatibility
        if (b.compatibility !== a.compatibility) {
          return (b.compatibility || 0) - (a.compatibility || 0);
        }
        // Then by urgency (Critical > High > Moderate > Low)
        const urgencyOrder: { [key: string]: number } = {
          "Critical - Immediate need": 4,
          "High - Within 6 months": 3,
          "Moderate - Within 1 year": 2,
          "Low - Monitoring": 1,
        };
        return (
          (urgencyOrder[b.urgencyLevel || ""] || 0) -
          (urgencyOrder[a.urgencyLevel || ""] || 0)
        );
      });

      // Sort other recipients by urgency only
      otherRecipientsList.sort((a, b) => {
        const urgencyOrder: { [key: string]: number } = {
          "Critical - Immediate need": 4,
          "High - Within 6 months": 3,
          "Moderate - Within 1 year": 2,
          "Low - Monitoring": 1,
        };
        return (
          (urgencyOrder[b.urgencyLevel || ""] || 0) -
          (urgencyOrder[a.urgencyLevel || ""] || 0)
        );
      });

      setRecipients(compatibleRecipients);
      setOtherRecipients(otherRecipientsList);
    } catch (err: any) {
      console.error("Error finding recipients:", err);
      setError("Failed to find recipients");
    }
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

      setDonorData((prev) => ({ ...prev, profilePicture: downloadURL }));
      setSuccess("Profile picture updated successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      console.error("Upload error:", err);
      setError(`Failed to upload image: ${err.message || "Unknown error"}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      // Calculate BMI if height and weight are provided
      let bmi: number | undefined;
      if (editForm.height && editForm.weight) {
        const heightInMeters = Number(editForm.height) / 100;
        bmi = Number(editForm.weight) / (heightInMeters * heightInMeters);
      }

      const updateData: any = {
        name: editForm.name,
        dateOfBirth: editForm.dateOfBirth,
        gender: editForm.gender,
        bloodGroup: editForm.bloodGroup,
        phone: editForm.phone,
        height: editForm.height ? Number(editForm.height) : undefined,
        weight: editForm.weight ? Number(editForm.weight) : undefined,
        bmi: bmi,
        organs: editForm.organs,
        medicalConditions: editForm.medicalConditions,
        medications: editForm.medications,
        surgeries: editForm.surgeries,
        lifestyle: editForm.lifestyle,
        emergencyContactName: editForm.emergencyContactName,
      };

      await updateDoc(doc(db, "users", user.uid), updateData);

      // Update local state
      setDonorData((prev) => ({ ...prev, ...updateData }));
      setEditDialogOpen(false);
      setSuccess("Profile updated successfully!");
      setTimeout(() => setSuccess(""), 3000);

      // Refresh recipients list
      findCompatibleRecipients();
    } catch (err: any) {
      setError("Failed to update profile");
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

  const toggleExpand = (recipientId: string) => {
    setExpandedCard(expandedCard === recipientId ? null : recipientId);
  };

  const getCompatibilityColor = (compatibility: number | undefined) => {
    if (!compatibility) return "#757575";
    if (compatibility >= 90) return "#4CAF50"; // Green
    if (compatibility >= 75) return "#8BC34A"; // Light green
    if (compatibility >= 60) return "#FFC107"; // Amber
    return "#FF9800"; // Orange
  };

  const getUrgencyColor = (urgency: string | undefined) => {
    if (!urgency) return "#757575";
    if (urgency.includes("Critical")) return "#F44336"; // Red
    if (urgency.includes("High")) return "#FF9800"; // Orange
    if (urgency.includes("Moderate")) return "#FFC107"; // Amber
    return "#4CAF50"; // Green
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <LinearProgress sx={{ borderRadius: 2 }} />
        <Typography variant="h6" textAlign="center" mt={2}>
          Loading your dashboard...
        </Typography>
      </Container>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: `linear-gradient(135deg, ${alpha(
          GRADIENT_START,
          0.03
        )} 0%, ${alpha(GRADIENT_END, 0.01)} 100%)`,
      }}
    >
      <Container maxWidth="lg" sx={{ py: 3 }}>
        {/* Header */}
        <Box
          sx={{
            mb: 2,
            pb: 2,
            borderBottom: `2px solid ${alpha(ACCENT_COLOR, 0.1)}`,
          }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            gap={2}
          >
            <Box>
              <Typography
                variant="h4"
                fontWeight="700"
                sx={{
                  background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  mb: 1,
                }}
              >
                Welcome, {donorData?.name || "Donor"}!
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Find recipients who need your help
              </Typography>
            </Box>
            <Stack direction="row" spacing={2}>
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
                Edit Profile
              </Button>
              <Button
                variant="outlined"
                startIcon={<LogoutIcon />}
                onClick={handleLogout}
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
                Logout
              </Button>
            </Stack>
          </Stack>
        </Box>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2, borderRadius: 2 }}
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        {success && (
          <Alert
            severity="success"
            sx={{ mb: 2, borderRadius: 2 }}
            onClose={() => setSuccess("")}
          >
            {success}
          </Alert>
        )}

        {/* Stats Card */}
        <Card
          elevation={0}
          sx={{
            mb: 2,
            borderRadius: 3,
            border: `1px solid ${alpha(ACCENT_COLOR, 0.1)}`,
            background: `linear-gradient(135deg, ${alpha(
              GRADIENT_START,
              0.08
            )}, ${alpha(GRADIENT_END, 0.04)})`,
            boxShadow: `0 2px 8px ${alpha(ACCENT_COLOR, 0.1)}`,
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Box sx={{ flex: 1 }}>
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
                    <PeopleIcon sx={{ fontSize: 32, color: ACCENT_COLOR }} />
                  </Box>
                  <Box>
                    <Typography variant="h4" fontWeight="700">
                      {recipients.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Compatible Recipients
                    </Typography>
                  </Box>
                </Stack>
              </Box>
              <Box sx={{ flex: 1 }}>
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
                    <FavoriteIcon sx={{ fontSize: 32, color: "#E91E63" }} />
                  </Box>
                  <Box>
                    <Typography variant="h4" fontWeight="700">
                      {donorData?.organs?.length || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Organs You're Donating
                    </Typography>
                  </Box>
                </Stack>
              </Box>
              <Box sx={{ flex: 1 }}>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      background: `linear-gradient(135deg, ${alpha(
                        "#4CAF50",
                        0.1
                      )}, ${alpha("#4CAF50", 0.05)})`,
                    }}
                  >
                    <LocalHospitalIcon
                      sx={{ fontSize: 32, color: "#4CAF50" }}
                    />
                  </Box>
                  <Box>
                    <Typography variant="h4" fontWeight="700">
                      {donorData?.bloodGroup || "N/A"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Your Blood Group
                    </Typography>
                  </Box>
                </Stack>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {/* Recipients Section */}
        <Box mb={2}>
          <Typography variant="h5" fontWeight="700" gutterBottom>
            Compatible Recipients
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            These recipients are waiting for organs you're willing to donate
          </Typography>
        </Box>

        {recipients.length === 0 ? (
          <Card
            elevation={0}
            sx={{
              borderRadius: 4,
              border: `2px dashed ${alpha(ACCENT_COLOR, 0.3)}`,
              background: alpha(ACCENT_COLOR, 0.02),
              p: 6,
              textAlign: "center",
            }}
          >
            <PeopleIcon sx={{ fontSize: 80, color: "text.secondary", mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No Compatible Recipients Found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {donorData?.organs && donorData.organs.length > 0
                ? "We're actively searching for recipients who need your help. Check back soon!"
                : "Please complete your profile and specify which organs you're willing to donate."}
            </Typography>
          </Card>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
              },
              gap: 3,
            }}
          >
            {recipients.map((recipient) => (
              <Box key={recipient.id}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 4,
                    border: `1px solid ${alpha(ACCENT_COLOR, 0.1)}`,
                    background: "#fff",
                    transition: "all 0.3s ease-in-out",
                    "&:hover": {
                      borderColor: ACCENT_COLOR,
                      boxShadow: `0 8px 24px ${alpha(ACCENT_COLOR, 0.15)}`,
                      transform: "translateY(-4px)",
                    },
                    overflow: "hidden",
                  }}
                >
                  <CardContent sx={{ p: 0 }}>
                    {/* Card Header */}
                    <Box
                      sx={{
                        p: 3,
                        background: `linear-gradient(135deg, ${alpha(
                          GRADIENT_START,
                          0.08
                        )}, ${alpha(GRADIENT_END, 0.05)})`,
                      }}
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        mb={2}
                      >
                        <Avatar
                          src={recipient.profilePicture}
                          sx={{
                            width: 60,
                            height: 60,
                            border: `2px solid ${alpha(ACCENT_COLOR, 0.2)}`,
                          }}
                        >
                          {recipient.name?.charAt(0) || "R"}
                        </Avatar>
                        <Chip
                          label={`${recipient.compatibility}% Match`}
                          size="small"
                          sx={{
                            backgroundColor: alpha(
                              getCompatibilityColor(recipient.compatibility),
                              0.2
                            ),
                            color: getCompatibilityColor(
                              recipient.compatibility
                            ),
                            fontWeight: 700,
                          }}
                        />
                      </Stack>
                      <Typography variant="h6" fontWeight="700" gutterBottom>
                        {recipient.name || "Recipient"}
                      </Typography>
                      <Stack
                        direction="row"
                        spacing={1}
                        flexWrap="wrap"
                        gap={1}
                      >
                        <Chip
                          label={recipient.requiredOrgan || "N/A"}
                          size="small"
                          sx={{
                            backgroundColor: alpha("#E91E63", 0.1),
                            color: "#E91E63",
                            fontWeight: 600,
                          }}
                        />
                        <Chip
                          label={recipient.bloodGroup || "N/A"}
                          size="small"
                          sx={{
                            backgroundColor: alpha(ACCENT_COLOR, 0.1),
                            color: ACCENT_COLOR,
                            fontWeight: 600,
                          }}
                        />
                      </Stack>
                    </Box>

                    {/* Card Body */}
                    <Box sx={{ p: 3 }}>
                      <Stack spacing={2}>
                        <Box>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            gutterBottom
                          >
                            Urgency Level
                          </Typography>
                          <Chip
                            label={recipient.urgencyLevel || "Not specified"}
                            size="small"
                            sx={{
                              backgroundColor: alpha(
                                getUrgencyColor(recipient.urgencyLevel),
                                0.1
                              ),
                              color: getUrgencyColor(recipient.urgencyLevel),
                              fontWeight: 600,
                            }}
                          />
                        </Box>

                        {recipient.hospital && (
                          <Box>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              gutterBottom
                            >
                              Hospital
                            </Typography>
                            <Typography variant="body1" fontWeight="500">
                              {recipient.hospital}
                            </Typography>
                          </Box>
                        )}

                        <Button
                          variant="outlined"
                          fullWidth
                          endIcon={
                            expandedCard === recipient.id ? (
                              <ExpandLessIcon />
                            ) : (
                              <ExpandMoreIcon />
                            )
                          }
                          onClick={() => toggleExpand(recipient.id)}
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
                          {expandedCard === recipient.id
                            ? "Show Less"
                            : "View Details"}
                        </Button>
                      </Stack>
                    </Box>

                    {/* Expanded Details */}
                    <Collapse in={expandedCard === recipient.id}>
                      <Box
                        sx={{
                          p: 3,
                          pt: 0,
                          background: alpha(ACCENT_COLOR, 0.02),
                        }}
                      >
                        <Divider sx={{ mb: 3 }} />
                        <Stack spacing={3}>
                          {/* Story */}
                          {recipient.story && (
                            <Box>
                              <Typography
                                variant="subtitle2"
                                fontWeight="700"
                                color="text.secondary"
                                gutterBottom
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1,
                                }}
                              >
                                <FavoriteIcon sx={{ fontSize: 18 }} />
                                Their Story
                              </Typography>
                              <Typography variant="body2" sx={{ mt: 1 }}>
                                {recipient.story}
                              </Typography>
                            </Box>
                          )}

                          {/* Medical Information */}
                          <Box>
                            <Typography
                              variant="subtitle2"
                              fontWeight="700"
                              color="text.secondary"
                              gutterBottom
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <LocalHospitalIcon sx={{ fontSize: 18 }} />
                              Medical Information
                            </Typography>
                            <Stack spacing={1.5} sx={{ mt: 1.5 }}>
                              {recipient.currentCondition && (
                                <Box>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    Current Condition
                                  </Typography>
                                  <Typography variant="body2" fontWeight="500">
                                    {recipient.currentCondition}
                                  </Typography>
                                </Box>
                              )}
                              {recipient.medicalHistory && (
                                <Box>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    Medical History
                                  </Typography>
                                  <Typography variant="body2" fontWeight="500">
                                    {recipient.medicalHistory}
                                  </Typography>
                                </Box>
                              )}
                              {recipient.medications && (
                                <Box>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    Medications
                                  </Typography>
                                  <Typography variant="body2" fontWeight="500">
                                    {recipient.medications}
                                  </Typography>
                                </Box>
                              )}
                              {recipient.allergies && (
                                <Box>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    Allergies
                                  </Typography>
                                  <Typography variant="body2" fontWeight="500">
                                    {recipient.allergies || "None"}
                                  </Typography>
                                </Box>
                              )}
                              {recipient.waitingTime && (
                                <Box>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    Waiting Time
                                  </Typography>
                                  <Typography variant="body2" fontWeight="500">
                                    {recipient.waitingTime}
                                  </Typography>
                                </Box>
                              )}
                              {recipient.height && recipient.weight && (
                                <Box>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    Physical Stats
                                  </Typography>
                                  <Typography variant="body2" fontWeight="500">
                                    {recipient.height} cm, {recipient.weight} kg
                                    {recipient.bmi &&
                                      ` (BMI: ${recipient.bmi.toFixed(1)})`}
                                  </Typography>
                                </Box>
                              )}
                            </Stack>
                          </Box>

                          {/* Photo Gallery */}
                          {recipient.photos && recipient.photos.length > 0 && (
                            <Box>
                              <Typography
                                variant="subtitle2"
                                fontWeight="700"
                                color="text.secondary"
                                gutterBottom
                              >
                                Photos ({recipient.photos.length})
                              </Typography>
                              <Box
                                sx={{
                                  display: "grid",
                                  gridTemplateColumns: "repeat(3, 1fr)",
                                  gap: 1,
                                  mt: 1.5,
                                }}
                              >
                                {recipient.photos
                                  .slice(0, 6)
                                  .map((photo, idx) => (
                                    <Box
                                      key={idx}
                                      component="img"
                                      src={photo}
                                      alt={`Photo ${idx + 1}`}
                                      sx={{
                                        width: "100%",
                                        aspectRatio: "1",
                                        objectFit: "cover",
                                        borderRadius: 1,
                                        border: `1px solid ${alpha(
                                          ACCENT_COLOR,
                                          0.1
                                        )}`,
                                      }}
                                    />
                                  ))}
                              </Box>
                            </Box>
                          )}

                          {/* Contact Information */}
                          <Box>
                            <Typography
                              variant="subtitle2"
                              fontWeight="700"
                              color="text.secondary"
                              gutterBottom
                            >
                              Contact Information
                            </Typography>
                            <Stack spacing={1.5} sx={{ mt: 1.5 }}>
                              {recipient.phone && (
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  spacing={1}
                                >
                                  <PhoneIcon
                                    sx={{
                                      fontSize: 18,
                                      color: "text.secondary",
                                    }}
                                  />
                                  <Typography variant="body2">
                                    {recipient.phone}
                                  </Typography>
                                </Stack>
                              )}
                              {recipient.email ? (
                                <Button
                                  variant="outlined"
                                  startIcon={<EmailIcon />}
                                  href={`mailto:${
                                    recipient.email
                                  }?subject=Organ Donation Inquiry - ${
                                    donorData?.name || "Donor"
                                  }&body=Hello ${
                                    recipient.name || "Recipient"
                                  },%0D%0A%0D%0AI saw your profile and I'm interested in learning more about how I can help. Please let me know if you'd like to discuss further.%0D%0A%0D%0ABest regards,%0D%0A${
                                    donorData?.name || "A Donor"
                                  }`}
                                  sx={{
                                    borderRadius: 2,
                                    borderColor: ACCENT_COLOR,
                                    color: ACCENT_COLOR,
                                    textTransform: "none",
                                    justifyContent: "flex-start",
                                    "&:hover": {
                                      borderColor: ACCENT_COLOR,
                                      backgroundColor: alpha(
                                        ACCENT_COLOR,
                                        0.08
                                      ),
                                    },
                                  }}
                                >
                                  {recipient.email}
                                </Button>
                              ) : (
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  spacing={1}
                                >
                                  <EmailIcon
                                    sx={{
                                      fontSize: 18,
                                      color: "text.secondary",
                                    }}
                                  />
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    Contact through platform
                                  </Typography>
                                </Stack>
                              )}
                            </Stack>
                          </Box>
                        </Stack>
                      </Box>
                    </Collapse>
                  </CardContent>
                </Card>
              </Box>
            ))}
          </Box>
        )}

        {/* Other Recipients Section - Show when no compatible recipients */}
        {recipients.length === 0 && otherRecipients.length > 0 && (
          <>
            <Box mt={3} mb={2}>
              <Alert
                severity="info"
                sx={{
                  mb: 2,
                  borderRadius: 2,
                  background: alpha(ACCENT_COLOR, 0.08),
                  border: `1px solid ${alpha(ACCENT_COLOR, 0.2)}`,
                }}
              >
                <Typography variant="body1" fontWeight="600" gutterBottom>
                  No Direct Matches Found
                </Typography>
                <Typography variant="body2">
                  While these recipients don't match your profile directly, you
                  can help by sharing their stories with others who might be
                  able to help.
                </Typography>
              </Alert>
              <Typography variant="h5" fontWeight="700" gutterBottom>
                Other Recipients in Need
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Share these recipients' stories with friends, family, or others
                who might be able to help
              </Typography>
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  md: "repeat(3, 1fr)",
                },
                gap: 3,
              }}
            >
              {otherRecipients.map((recipient) => (
                <Box key={recipient.id}>
                  <Card
                    elevation={0}
                    sx={{
                      borderRadius: 4,
                      border: `1px solid ${alpha("#FF9800", 0.2)}`,
                      background: "#fff",
                      transition: "all 0.3s ease-in-out",
                      "&:hover": {
                        borderColor: "#FF9800",
                        boxShadow: `0 8px 24px ${alpha("#FF9800", 0.15)}`,
                        transform: "translateY(-4px)",
                      },
                      overflow: "hidden",
                    }}
                  >
                    <CardContent sx={{ p: 0 }}>
                      {/* Card Header */}
                      <Box
                        sx={{
                          p: 3,
                          background: `linear-gradient(135deg, ${alpha(
                            "#FF9800",
                            0.08
                          )}, ${alpha("#FF9800", 0.05)})`,
                        }}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          justifyContent="space-between"
                          mb={2}
                        >
                          <Avatar
                            src={recipient.profilePicture}
                            sx={{
                              width: 60,
                              height: 60,
                              border: `2px solid ${alpha("#FF9800", 0.2)}`,
                            }}
                          >
                            {recipient.name?.charAt(0) || "R"}
                          </Avatar>
                          <Chip
                            label="Refer to Others"
                            size="small"
                            sx={{
                              backgroundColor: alpha("#FF9800", 0.2),
                              color: "#FF9800",
                              fontWeight: 700,
                            }}
                          />
                        </Stack>
                        <Typography variant="h6" fontWeight="700" gutterBottom>
                          {recipient.name || "Recipient"}
                        </Typography>
                        <Stack
                          direction="row"
                          spacing={1}
                          flexWrap="wrap"
                          gap={1}
                        >
                          <Chip
                            label={recipient.requiredOrgan || "N/A"}
                            size="small"
                            sx={{
                              backgroundColor: alpha("#E91E63", 0.1),
                              color: "#E91E63",
                              fontWeight: 600,
                            }}
                          />
                          <Chip
                            label={recipient.bloodGroup || "N/A"}
                            size="small"
                            sx={{
                              backgroundColor: alpha(ACCENT_COLOR, 0.1),
                              color: ACCENT_COLOR,
                              fontWeight: 600,
                            }}
                          />
                        </Stack>
                      </Box>

                      {/* Card Body */}
                      <Box sx={{ p: 3 }}>
                        <Stack spacing={2}>
                          <Box>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              gutterBottom
                            >
                              Urgency Level
                            </Typography>
                            <Chip
                              label={recipient.urgencyLevel || "Not specified"}
                              size="small"
                              sx={{
                                backgroundColor: alpha(
                                  getUrgencyColor(recipient.urgencyLevel),
                                  0.1
                                ),
                                color: getUrgencyColor(recipient.urgencyLevel),
                                fontWeight: 600,
                              }}
                            />
                          </Box>

                          {recipient.hospital && (
                            <Box>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                gutterBottom
                              >
                                Hospital
                              </Typography>
                              <Typography variant="body1" fontWeight="500">
                                {recipient.hospital}
                              </Typography>
                            </Box>
                          )}

                          <Stack spacing={1.5}>
                            {recipient.email && (
                              <Button
                                variant="contained"
                                fullWidth
                                startIcon={<EmailIcon />}
                                href={`mailto:${
                                  recipient.email
                                }?subject=Organ Donation Inquiry - ${
                                  donorData?.name || "Donor"
                                }&body=Hello ${
                                  recipient.name || "Recipient"
                                },%0D%0A%0D%0AI saw your profile and I'm interested in learning more about how I can help. Please let me know if you'd like to discuss further.%0D%0A%0D%0ABest regards,%0D%0A${
                                  donorData?.name || "A Donor"
                                }`}
                                sx={{
                                  borderRadius: 2,
                                  background: `linear-gradient(135deg, #FF9800, #FB8C00)`,
                                  textTransform: "none",
                                  fontWeight: 600,
                                  "&:hover": {
                                    background: `linear-gradient(135deg, #F57C00, #E65100)`,
                                  },
                                }}
                              >
                                Send Email
                              </Button>
                            )}
                            <Button
                              variant="outlined"
                              fullWidth
                              endIcon={
                                expandedCard === recipient.id ? (
                                  <ExpandLessIcon />
                                ) : (
                                  <ExpandMoreIcon />
                                )
                              }
                              onClick={() => toggleExpand(recipient.id)}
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
                              {expandedCard === recipient.id
                                ? "Show Less"
                                : "View Details"}
                            </Button>
                          </Stack>
                        </Stack>
                      </Box>

                      {/* Expanded Details */}
                      <Collapse in={expandedCard === recipient.id}>
                        <Box
                          sx={{
                            p: 3,
                            pt: 0,
                            background: alpha("#FF9800", 0.02),
                          }}
                        >
                          <Divider sx={{ mb: 3 }} />
                          <Stack spacing={3}>
                            {/* Story */}
                            {recipient.story && (
                              <Box>
                                <Typography
                                  variant="subtitle2"
                                  fontWeight="700"
                                  color="text.secondary"
                                  gutterBottom
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1,
                                  }}
                                >
                                  <FavoriteIcon sx={{ fontSize: 18 }} />
                                  Their Story
                                </Typography>
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                  {recipient.story}
                                </Typography>
                              </Box>
                            )}

                            {/* Medical Information */}
                            <Box>
                              <Typography
                                variant="subtitle2"
                                fontWeight="700"
                                color="text.secondary"
                                gutterBottom
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1,
                                }}
                              >
                                <LocalHospitalIcon sx={{ fontSize: 18 }} />
                                Medical Information
                              </Typography>
                              <Stack spacing={1.5} sx={{ mt: 1.5 }}>
                                {recipient.currentCondition && (
                                  <Box>
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                    >
                                      Current Condition
                                    </Typography>
                                    <Typography
                                      variant="body2"
                                      fontWeight="500"
                                    >
                                      {recipient.currentCondition}
                                    </Typography>
                                  </Box>
                                )}
                                {recipient.medicalHistory && (
                                  <Box>
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                    >
                                      Medical History
                                    </Typography>
                                    <Typography
                                      variant="body2"
                                      fontWeight="500"
                                    >
                                      {recipient.medicalHistory}
                                    </Typography>
                                  </Box>
                                )}
                                {recipient.waitingTime && (
                                  <Box>
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                    >
                                      Waiting Time
                                    </Typography>
                                    <Typography
                                      variant="body2"
                                      fontWeight="500"
                                    >
                                      {recipient.waitingTime}
                                    </Typography>
                                  </Box>
                                )}
                              </Stack>
                            </Box>
                          </Stack>
                        </Box>
                      </Collapse>
                    </CardContent>
                  </Card>
                </Box>
              ))}
            </Box>
          </>
        )}

        {/* Success Stories Section */}
        <Card
          elevation={0}
          sx={{
            mt: 4,
            mb: 2,
            borderRadius: 3,
            border: `1px solid ${alpha("#4CAF50", 0.2)}`,
            background: `linear-gradient(135deg, ${alpha(
              "#4CAF50",
              0.08
            )}, ${alpha("#81C784", 0.04)})`,
            boxShadow: `0 2px 8px ${alpha("#4CAF50", 0.1)}`,
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Stack direction="row" alignItems="center" spacing={2} mb={2}>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  background: `linear-gradient(135deg, ${alpha(
                    "#4CAF50",
                    0.2
                  )}, ${alpha("#81C784", 0.1)})`,
                }}
              >
                <EmojiEventsIcon sx={{ fontSize: 28, color: "#4CAF50" }} />
              </Box>
              <Box>
                <Typography variant="h5" fontWeight="700">
                  Success Stories
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Real donors sharing their journey
                </Typography>
              </Box>
            </Stack>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  md: "repeat(3, 1fr)",
                },
                gap: 2,
              }}
            >
              {[
                {
                  name: "Sarah Johnson",
                  organ: "Kidney",
                  quote:
                    "Donating my kidney was one of the most rewarding experiences. I'm healthy, active, and knowing I saved a life gives me purpose every day.",
                  time: "2 years ago",
                  icon: <HealthAndSafetyIcon />,
                },
                {
                  name: "Michael Chen",
                  organ: "Liver",
                  quote:
                    "I donated part of my liver to a stranger. The recovery was smooth, and I'm back to my normal life. The recipient is thriving too!",
                  time: "1 year ago",
                  icon: <CelebrationIcon />,
                },
                {
                  name: "Emma Rodriguez",
                  organ: "Bone Marrow",
                  quote:
                    "Bone marrow donation was simpler than I expected. I helped save a child's life and I feel incredible about it. No regrets!",
                  time: "6 months ago",
                  icon: <FavoriteIcon />,
                },
              ].map((story, index) => (
                <Card
                  key={index}
                  elevation={0}
                  sx={{
                    borderRadius: 2,
                    border: `1px solid ${alpha("#4CAF50", 0.15)}`,
                    background: "#fff",
                    p: 2.5,
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      transform: "translateY(-2px)",
                      boxShadow: `0 4px 12px ${alpha("#4CAF50", 0.15)}`,
                    },
                  }}
                >
                  <Stack spacing={2}>
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                      <Box
                        sx={{
                          p: 1,
                          borderRadius: 1.5,
                          background: alpha("#4CAF50", 0.1),
                          color: "#4CAF50",
                        }}
                      >
                        {story.icon}
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" fontWeight="700">
                          {story.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Donated {story.organ} • {story.time}
                        </Typography>
                      </Box>
                    </Stack>
                    <Typography
                      variant="body2"
                      sx={{
                        fontStyle: "italic",
                        color: "text.secondary",
                        lineHeight: 1.6,
                      }}
                    >
                      "{story.quote}"
                    </Typography>
                  </Stack>
                </Card>
              ))}
            </Box>
          </CardContent>
        </Card>

        {/* Edit Profile Dialog */}
        <Dialog
          open={editDialogOpen}
          onClose={() => setEditDialogOpen(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 4,
            },
          }}
        >
          <DialogTitle
            sx={{
              background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
              color: "#fff",
              fontWeight: 700,
            }}
          >
            Edit Your Profile
          </DialogTitle>
          <DialogContent sx={{ p: 4 }}>
            <Stack spacing={3}>
              {/* Profile Picture */}
              <Box textAlign="center">
                <Avatar
                  src={donorData?.profilePicture}
                  sx={{
                    width: 120,
                    height: 120,
                    mx: "auto",
                    mb: 2,
                    border: `3px solid ${alpha(ACCENT_COLOR, 0.2)}`,
                  }}
                >
                  {donorData?.name?.charAt(0) || "D"}
                </Avatar>
                <input
                  accept="image/*"
                  style={{ display: "none" }}
                  id="profile-picture-upload"
                  type="file"
                  onChange={handleImageUpload}
                  disabled={uploading}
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
                    {uploading ? "Uploading..." : "Change Profile Picture"}
                  </Button>
                </label>
              </Box>

              {/* Name */}
              <TextField
                label="Full Name"
                value={editForm.name}
                onChange={(e) =>
                  setEditForm({ ...editForm, name: e.target.value })
                }
                fullWidth
                required
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
                }}
              />

              {/* Date of Birth */}
              <TextField
                label="Date of Birth"
                type="date"
                value={editForm.dateOfBirth}
                onChange={(e) =>
                  setEditForm({ ...editForm, dateOfBirth: e.target.value })
                }
                fullWidth
                required
                InputLabelProps={{ shrink: true }}
                inputProps={{ max: new Date().toISOString().split("T")[0] }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
                }}
              />

              {/* Gender */}
              <FormControl fullWidth required>
                <InputLabel>Gender</InputLabel>
                <Select
                  value={editForm.gender}
                  onChange={(e) =>
                    setEditForm({ ...editForm, gender: e.target.value })
                  }
                  label="Gender"
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="Male">Male</MenuItem>
                  <MenuItem value="Female">Female</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                  <MenuItem value="Prefer not to say">
                    Prefer not to say
                  </MenuItem>
                </Select>
              </FormControl>

              {/* Blood Group */}
              <FormControl fullWidth required>
                <InputLabel>Blood Group</InputLabel>
                <Select
                  value={editForm.bloodGroup}
                  onChange={(e) =>
                    setEditForm({ ...editForm, bloodGroup: e.target.value })
                  }
                  label="Blood Group"
                  sx={{ borderRadius: 2 }}
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <MenuItem key={bg} value={bg}>
                      {bg}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Phone */}
              <TextField
                label="Phone Number"
                value={editForm.phone}
                onChange={(e) =>
                  setEditForm({ ...editForm, phone: e.target.value })
                }
                fullWidth
                required
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
                }}
              />

              {/* Height & Weight */}
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  label="Height (cm)"
                  type="number"
                  value={editForm.height}
                  onChange={(e) =>
                    setEditForm({ ...editForm, height: e.target.value })
                  }
                  fullWidth
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                    },
                  }}
                />
                <TextField
                  label="Weight (kg)"
                  type="number"
                  value={editForm.weight}
                  onChange={(e) =>
                    setEditForm({ ...editForm, weight: e.target.value })
                  }
                  fullWidth
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                    },
                  }}
                />
              </Stack>

              {/* Organs */}
              <FormControl fullWidth required>
                <InputLabel>Organs You're Willing to Donate</InputLabel>
                <Select
                  multiple
                  value={editForm.organs}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      organs:
                        typeof e.target.value === "string"
                          ? e.target.value.split(",")
                          : e.target.value,
                    })
                  }
                  input={
                    <OutlinedInput label="Organs You're Willing to Donate" />
                  }
                  renderValue={(selected) => (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip
                          key={value}
                          label={value}
                          size="small"
                          sx={{
                            backgroundColor: alpha(ACCENT_COLOR, 0.1),
                            color: ACCENT_COLOR,
                          }}
                        />
                      ))}
                    </Box>
                  )}
                  sx={{ borderRadius: 2 }}
                >
                  {ORGANS.map((organ) => (
                    <MenuItem key={organ} value={organ}>
                      {organ}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  Select all organs you're willing to donate
                </FormHelperText>
              </FormControl>

              {/* Medical Conditions */}
              <FormControl fullWidth required>
                <InputLabel>Medical Conditions</InputLabel>
                <Select
                  value={editForm.medicalConditions}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      medicalConditions: e.target.value,
                    })
                  }
                  label="Medical Conditions"
                  sx={{ borderRadius: 2 }}
                >
                  {MEDICAL_CONDITIONS.map((condition) => (
                    <MenuItem key={condition} value={condition}>
                      {condition}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Medications */}
              <FormControl fullWidth required>
                <InputLabel>Current Medications</InputLabel>
                <Select
                  value={editForm.medications}
                  onChange={(e) =>
                    setEditForm({ ...editForm, medications: e.target.value })
                  }
                  label="Current Medications"
                  sx={{ borderRadius: 2 }}
                >
                  {MEDICATIONS.map((med) => (
                    <MenuItem key={med} value={med}>
                      {med}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Surgeries */}
              <FormControl fullWidth required>
                <InputLabel>Previous Surgeries</InputLabel>
                <Select
                  value={editForm.surgeries}
                  onChange={(e) =>
                    setEditForm({ ...editForm, surgeries: e.target.value })
                  }
                  label="Previous Surgeries"
                  sx={{ borderRadius: 2 }}
                >
                  {SURGERIES.map((surgery) => (
                    <MenuItem key={surgery} value={surgery}>
                      {surgery}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Lifestyle */}
              <FormControl fullWidth>
                <InputLabel>Lifestyle Information</InputLabel>
                <Select
                  value={editForm.lifestyle}
                  onChange={(e) =>
                    setEditForm({ ...editForm, lifestyle: e.target.value })
                  }
                  label="Lifestyle Information"
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="Non-smoker, No alcohol">
                    Non-smoker, No alcohol
                  </MenuItem>
                  <MenuItem value="Non-smoker, Occasional alcohol">
                    Non-smoker, Occasional alcohol
                  </MenuItem>
                  <MenuItem value="Former smoker, No alcohol">
                    Former smoker, No alcohol
                  </MenuItem>
                  <MenuItem value="Former smoker, Occasional alcohol">
                    Former smoker, Occasional alcohol
                  </MenuItem>
                  <MenuItem value="Current smoker">Current smoker</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
              </FormControl>

              {/* Emergency Contact */}
              <TextField
                label="Emergency Contact Name"
                value={editForm.emergencyContactName}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    emergencyContactName: e.target.value,
                  })
                }
                fullWidth
                required
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
                }}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button
              onClick={() => setEditDialogOpen(false)}
              sx={{
                borderRadius: 2,
                textTransform: "none",
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveProfile}
              variant="contained"
              sx={{
                borderRadius: 2,
                background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                textTransform: "none",
                "&:hover": {
                  background: `linear-gradient(135deg, #1565C0, #1976D2)`,
                },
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

export default DonorDashboard;
