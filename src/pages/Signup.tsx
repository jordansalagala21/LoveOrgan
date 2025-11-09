import React, { useState } from "react";
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Stack,
  LinearProgress,
  Divider,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  FormHelperText,
  Chip,
  OutlinedInput,
  alpha,
  Alert,
  IconButton,
  InputAdornment,
  Dialog,
  DialogContent,
  DialogActions,
} from "@mui/material";
import VolunteerActivismIcon from "@mui/icons-material/VolunteerActivism";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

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
  "Gallbladder Removal (Cholecystectomy)",
  "Hernia Repair",
  "Knee Surgery",
  "Hip Surgery",
  "Shoulder Surgery",
  "Cataract Surgery",
  "C-Section",
  "Tonsillectomy",
  "Cardiac Surgery",
  "Abdominal Surgery",
  "Orthopedic Surgery",
  "Other",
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

interface Question {
  label: string;
  field: string;
  type:
    | "text"
    | "number"
    | "date"
    | "select"
    | "multiselect"
    | "textarea"
    | "tel"
    | "email"
    | "heightweight";
  required?: boolean;
  options?: string[];
  validation?: (value: any) => string | null;
  helperText?: string;
}

const Signup: React.FC = () => {
  const [role, setRole] = useState<"donor" | "recipient" | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const navigate = useNavigate();

  const donorQuestions: Question[] = [
    {
      label: "Full Name",
      field: "name",
      type: "text",
      required: true,
      validation: (value) => {
        if (!value || value.trim().length < 2) {
          return "Name must be at least 2 characters";
        }
        return null;
      },
    },
    {
      label: "Date of Birth",
      field: "dateOfBirth",
      type: "date",
      required: true,
      validation: (value) => {
        if (!value) return "Date of birth is required";
        const birthDate = new Date(value);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (
          monthDiff < 0 ||
          (monthDiff === 0 && today.getDate() < birthDate.getDate())
        ) {
          age--;
        }
        if (age < 18) return "You must be at least 18 years old";
        if (age > 100) return "Please enter a valid date of birth";
        if (birthDate > today) return "Date of birth cannot be in the future";
        return null;
      },
    },
    {
      label: "Gender",
      field: "gender",
      type: "select",
      required: true,
      options: ["Male", "Female", "Other", "Prefer not to say"],
    },
    {
      label: "Blood Group",
      field: "bloodGroup",
      type: "select",
      required: true,
      options: BLOOD_GROUPS,
      helperText: "This is crucial for organ matching",
    },
    {
      label: "Phone Number",
      field: "phone",
      type: "tel",
      required: true,
      validation: (value) => {
        if (!value) return "Phone number is required";
        const phoneRegex = /^[\d\s\-\+\(\)]+$/;
        if (!phoneRegex.test(value) || value.replace(/\D/g, "").length < 10) {
          return "Please enter a valid phone number";
        }
        return null;
      },
    },
    {
      label: "Height & Weight",
      field: "heightWeight",
      type: "heightweight",
      required: true,
      validation: (value) => {
        if (!value || !value.height || !value.weight) {
          return "Both height and weight are required";
        }
        const height = Number(value.height);
        const weight = Number(value.weight);
        if (height < 100 || height > 250) {
          return "Please enter a valid height (100-250 cm)";
        }
        if (weight < 30 || weight > 300) {
          return "Please enter a valid weight (30-300 kg)";
        }
        return null;
      },
    },
    {
      label: "Organs You're Willing to Donate",
      field: "organs",
      type: "multiselect",
      required: true,
      options: ORGANS,
      helperText: "Select all organs you're willing to donate",
      validation: (value) => {
        if (!value || (Array.isArray(value) && value.length === 0)) {
          return "Please select at least one organ";
        }
        return null;
      },
    },
    {
      label: "Medical Conditions",
      field: "medicalConditions",
      type: "select",
      required: true,
      options: MEDICAL_CONDITIONS,
      helperText: "Select any existing medical conditions",
    },
    {
      label: "Current Medications",
      field: "medications",
      type: "select",
      required: true,
      options: MEDICATIONS,
      helperText: "Select current medications you are taking",
    },
    {
      label: "Previous Surgeries",
      field: "surgeries",
      type: "select",
      required: true,
      options: SURGERIES,
      helperText: "Select any previous surgeries you have had",
    },
    {
      label: "Lifestyle Information",
      field: "lifestyle",
      type: "select",
      options: [
        "Non-smoker, No alcohol",
        "Non-smoker, Occasional alcohol",
        "Former smoker, No alcohol",
        "Former smoker, Occasional alcohol",
        "Current smoker",
        "Other",
      ],
      helperText: "This helps assess organ health",
    },
    {
      label: "Emergency Contact Name",
      field: "emergencyContactName",
      type: "text",
      required: true,
      validation: (value) => {
        if (!value || value.trim().length < 2) {
          return "Emergency contact name is required";
        }
        return null;
      },
    },
  ];

  const recipientQuestions: Question[] = [
    {
      label: "Full Name",
      field: "name",
      type: "text",
      required: true,
      validation: (value) => {
        if (!value || value.trim().length < 2) {
          return "Name must be at least 2 characters";
        }
        return null;
      },
    },
    {
      label: "Date of Birth",
      field: "dateOfBirth",
      type: "date",
      required: true,
      validation: (value) => {
        if (!value) return "Date of birth is required";
        const birthDate = new Date(value);
        const today = new Date();
        if (birthDate > today) return "Date of birth cannot be in the future";
        return null;
      },
    },
    {
      label: "Gender",
      field: "gender",
      type: "select",
      required: true,
      options: ["Male", "Female", "Other", "Prefer not to say"],
    },
    {
      label: "Blood Group",
      field: "bloodGroup",
      type: "select",
      required: true,
      options: BLOOD_GROUPS,
      helperText: "Required for organ matching",
    },
    {
      label: "Required Organ",
      field: "requiredOrgan",
      type: "select",
      required: true,
      options: ORGANS,
      helperText: "Which organ do you need?",
    },
    {
      label: "Medical Urgency Level",
      field: "urgencyLevel",
      type: "select",
      required: true,
      options: URGENCY_LEVELS,
      helperText: "How urgent is your need?",
    },
    {
      label: "Phone Number",
      field: "phone",
      type: "tel",
      required: true,
      validation: (value) => {
        if (!value) return "Phone number is required";
        const phoneRegex = /^[\d\s\-\+\(\)]+$/;
        if (!phoneRegex.test(value) || value.replace(/\D/g, "").length < 10) {
          return "Please enter a valid phone number";
        }
        return null;
      },
    },
    {
      label: "Height & Weight",
      field: "heightWeight",
      type: "heightweight",
      required: true,
      validation: (value) => {
        if (!value || !value.height || !value.weight) {
          return "Both height and weight are required";
        }
        const height = Number(value.height);
        const weight = Number(value.weight);
        if (height < 100 || height > 250) {
          return "Please enter a valid height (100-250 cm)";
        }
        if (weight < 30 || weight > 300) {
          return "Please enter a valid weight (30-300 kg)";
        }
        return null;
      },
    },
    {
      label: "Current Medical Condition",
      field: "currentCondition",
      type: "select",
      required: true,
      options: CURRENT_MEDICAL_CONDITIONS,
      helperText: "Select your current medical condition",
    },
    {
      label: "Medical History",
      field: "medicalHistory",
      type: "select",
      required: true,
      options: MEDICAL_HISTORY_OPTIONS,
      helperText: "Select your medical history",
    },
    {
      label: "Current Medications",
      field: "medications",
      type: "select",
      required: true,
      options: MEDICATIONS,
      helperText: "Select current medications you are taking",
    },
    {
      label: "Allergies",
      field: "allergies",
      type: "select",
      options: ALLERGIES_OPTIONS,
      helperText: "Select any allergies you have",
    },
    {
      label: "Hospital/Medical Facility",
      field: "hospital",
      type: "text",
      required: true,
      helperText: "Name of your treating hospital or medical facility",
      validation: (value) => {
        if (!value || value.trim().length < 3) {
          return "Hospital name is required";
        }
        return null;
      },
    },
    {
      label: "How long on waiting list?",
      field: "waitingTime",
      type: "select",
      options: WAITING_LIST_DURATION,
      helperText: "Select how long you've been on the waiting list",
    },
    {
      label: "Your Story",
      field: "story",
      type: "textarea",
      helperText:
        "Share your story to help donors understand your situation (optional but recommended)",
    },
    {
      label: "Emergency Contact Name",
      field: "emergencyContactName",
      type: "text",
      required: true,
      validation: (value) => {
        if (!value || value.trim().length < 2) {
          return "Emergency contact name is required";
        }
        return null;
      },
    },
  ];

  const currentQuestions =
    role === "donor" ? donorQuestions : recipientQuestions;

  const progress =
    role && currentQuestions.length
      ? ((step + 1) / currentQuestions.length) * 100
      : 0;

  const validateField = (question: Question, value: any): string | null => {
    if (question.required) {
      if (question.type === "heightweight") {
        if (!value || !value.height || !value.weight) {
          return `${question.label} is required`;
        }
      } else if (Array.isArray(value) && value.length === 0) {
        return `${question.label} is required`;
      } else if (!value) {
        return `${question.label} is required`;
      }
    }
    if (question.validation) {
      return question.validation(value);
    }
    return null;
  };

  const handleChange = (field: string, value: any) => {
    setAnswers((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleNext = () => {
    const currentQuestion = currentQuestions[step];
    const value = answers[currentQuestion.field];
    const error = validateField(currentQuestion, value);

    if (error) {
      setErrors((prev) => ({ ...prev, [currentQuestion.field]: error }));
      return;
    }

    // Clear error if validation passes
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[currentQuestion.field];
      return newErrors;
    });

    if (step < currentQuestions.length - 1) {
      setStep((prev) => prev + 1);
    } else {
      setStep(currentQuestions.length);
    }
  };

  const handleBack = () => {
    if (step === 0) {
      setRole(null);
      setAnswers({});
      setErrors({});
    } else {
      setStep((prev) => prev - 1);
    }
  };

  const validateEmail = (email: string): string | null => {
    if (!email) return "Email is required";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return "Please enter a valid email address";
    return null;
  };

  const validatePassword = (password: string): string | null => {
    if (!password) return "Password is required";
    if (password.length < 8) return "Password must be at least 8 characters";
    if (!/(?=.*[a-z])/.test(password))
      return "Password must contain at least one lowercase letter";
    if (!/(?=.*[A-Z])/.test(password))
      return "Password must contain at least one uppercase letter";
    if (!/(?=.*\d)/.test(password))
      return "Password must contain at least one number";
    return null;
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    const error = validateEmail(value);
    setEmailError(error || "");
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    const error = validatePassword(value);
    setPasswordError(error || "");
    if (confirmPassword && value !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match");
    } else if (confirmPassword) {
      setConfirmPasswordError("");
    }
  };

  const handleConfirmPasswordChange = (value: string) => {
    setConfirmPassword(value);
    if (value !== password) {
      setConfirmPasswordError("Passwords do not match");
    } else {
      setConfirmPasswordError("");
    }
  };

  const handleSignup = async () => {
    setSubmitError("");

    // Validate email and password
    const emailErr = validateEmail(email);
    const passwordErr = validatePassword(password);

    if (emailErr) {
      setEmailError(emailErr);
      return;
    }
    if (passwordErr) {
      setPasswordError(passwordErr);
      return;
    }
    if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      // Process heightWeight field
      const processedAnswers = { ...answers };
      if (processedAnswers.heightWeight) {
        processedAnswers.height = Number(processedAnswers.heightWeight.height);
        processedAnswers.weight = Number(processedAnswers.heightWeight.weight);
        // Calculate BMI
        const height = processedAnswers.height / 100; // Convert cm to meters
        const weight = processedAnswers.weight;
        processedAnswers.bmi = (weight / (height * height)).toFixed(2);
        delete processedAnswers.heightWeight;
      }

      await setDoc(doc(db, "users", userCredential.user.uid), {
        role,
        email,
        ...processedAnswers,
        createdAt: new Date(),
      });

      setShowSuccessDialog(true);
    } catch (err: any) {
      setSubmitError(err.message || "An error occurred during signup");
    }
  };

  const handleGoogleSignup = async () => {
    setSubmitError("");

    // Validate that all required questions are answered
    const missingFields: string[] = [];
    currentQuestions.forEach((q) => {
      if (q.required) {
        const value = answers[q.field];
        if (q.type === "heightweight") {
          if (!value || !value.height || !value.weight) {
            missingFields.push(q.label);
          }
        } else if (Array.isArray(value) && value.length === 0) {
          missingFields.push(q.label);
        } else if (!value) {
          missingFields.push(q.label);
        }
      }
    });

    if (missingFields.length > 0) {
      setSubmitError(
        `Please complete all required fields: ${missingFields.join(", ")}`
      );
      return;
    }

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      // Process heightWeight field
      const processedAnswers = { ...answers };
      if (processedAnswers.heightWeight) {
        processedAnswers.height = Number(processedAnswers.heightWeight.height);
        processedAnswers.weight = Number(processedAnswers.heightWeight.weight);
        // Calculate BMI
        const height = processedAnswers.height / 100; // Convert cm to meters
        const weight = processedAnswers.weight;
        processedAnswers.bmi = (weight / (height * height)).toFixed(2);
        delete processedAnswers.heightWeight;
      }

      await setDoc(doc(db, "users", result.user.uid), {
        role,
        email: result.user.email,
        ...processedAnswers,
        googleUser: true,
        createdAt: new Date(),
      });

      setShowSuccessDialog(true);
    } catch (err: any) {
      setSubmitError(err.message || "An error occurred during signup");
    }
  };

  const handleCloseSuccessDialog = () => {
    setShowSuccessDialog(false);
    navigate(role === "donor" ? "/donor-dashboard" : "/recipient-dashboard");
  };

  const renderField = (question: Question) => {
    const value = answers[question.field] || "";
    const error = errors[question.field];

    switch (question.type) {
      case "select":
        return (
          <FormControl
            fullWidth
            error={!!error}
            required={question.required}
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
            <InputLabel>{question.label}</InputLabel>
            <Select
              value={value}
              onChange={(e) => handleChange(question.field, e.target.value)}
              label={question.label}
              MenuProps={{
                PaperProps: {
                  sx: {
                    borderRadius: 2,
                    mt: 1,
                    boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                    "& .MuiMenuItem-root": {
                      borderRadius: 1,
                      mx: 1,
                      my: 0.5,
                      transition: "all 0.2s ease-in-out",
                      "&:hover": {
                        backgroundColor: alpha(ACCENT_COLOR, 0.08),
                        transform: "translateX(4px)",
                      },
                      "&.Mui-selected": {
                        backgroundColor: alpha(ACCENT_COLOR, 0.12),
                        color: ACCENT_COLOR,
                        fontWeight: 600,
                        "&:hover": {
                          backgroundColor: alpha(ACCENT_COLOR, 0.16),
                        },
                      },
                    },
                  },
                },
              }}
            >
              {question.options?.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </Select>
            {error && (
              <FormHelperText sx={{ mt: 1, ml: 0 }}>{error}</FormHelperText>
            )}
            {question.helperText && !error && (
              <FormHelperText sx={{ mt: 1, ml: 0 }}>
                {question.helperText}
              </FormHelperText>
            )}
          </FormControl>
        );

      case "multiselect":
        return (
          <FormControl
            fullWidth
            error={!!error}
            required={question.required}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                backgroundColor: alpha(ACCENT_COLOR, 0.02),
                transition: "all 0.2s ease-in-out",
                minHeight: 56,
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
            <InputLabel>{question.label}</InputLabel>
            <Select
              multiple
              value={Array.isArray(value) ? value : []}
              onChange={(e) => handleChange(question.field, e.target.value)}
              input={<OutlinedInput label={question.label} />}
              renderValue={(selected) => (
                <Box
                  sx={{ display: "flex", flexWrap: "wrap", gap: 1, py: 0.5 }}
                >
                  {selected.map((val: string) => (
                    <Chip
                      key={val}
                      label={val}
                      size="small"
                      sx={{
                        backgroundColor: alpha(ACCENT_COLOR, 0.1),
                        color: ACCENT_COLOR,
                        fontWeight: 600,
                        border: `1px solid ${alpha(ACCENT_COLOR, 0.3)}`,
                        "& .MuiChip-deleteIcon": {
                          color: ACCENT_COLOR,
                          "&:hover": {
                            color: GRADIENT_END,
                          },
                        },
                      }}
                    />
                  ))}
                </Box>
              )}
              MenuProps={{
                PaperProps: {
                  sx: {
                    borderRadius: 2,
                    mt: 1,
                    boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                    "& .MuiMenuItem-root": {
                      borderRadius: 1,
                      mx: 1,
                      my: 0.5,
                      transition: "all 0.2s ease-in-out",
                      "&:hover": {
                        backgroundColor: alpha(ACCENT_COLOR, 0.08),
                        transform: "translateX(4px)",
                      },
                      "&.Mui-selected": {
                        backgroundColor: alpha(ACCENT_COLOR, 0.12),
                        color: ACCENT_COLOR,
                        fontWeight: 600,
                        "&:hover": {
                          backgroundColor: alpha(ACCENT_COLOR, 0.16),
                        },
                      },
                    },
                  },
                },
              }}
            >
              {question.options?.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </Select>
            {error && (
              <FormHelperText sx={{ mt: 1, ml: 0 }}>{error}</FormHelperText>
            )}
            {question.helperText && !error && (
              <FormHelperText sx={{ mt: 1, ml: 0 }}>
                {question.helperText}
              </FormHelperText>
            )}
          </FormControl>
        );

      case "textarea":
        return (
          <TextField
            fullWidth
            label={question.label}
            multiline
            rows={4}
            value={value}
            onChange={(e) => handleChange(question.field, e.target.value)}
            error={!!error}
            helperText={error || question.helperText}
            required={question.required}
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
        );

      case "heightweight":
        const heightWeightValue = value || { height: "", weight: "" };
        return (
          <Box>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                fullWidth
                label="Height (cm)"
                type="number"
                value={heightWeightValue.height || ""}
                onChange={(e) =>
                  handleChange(question.field, {
                    ...heightWeightValue,
                    height: e.target.value,
                  })
                }
                error={!!error}
                required={question.required}
                helperText={error ? undefined : "Enter height in centimeters"}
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
                fullWidth
                label="Weight (kg)"
                type="number"
                value={heightWeightValue.weight || ""}
                onChange={(e) =>
                  handleChange(question.field, {
                    ...heightWeightValue,
                    weight: e.target.value,
                  })
                }
                error={!!error}
                required={question.required}
                helperText={error ? undefined : "Enter weight in kilograms"}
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
            {error && (
              <FormHelperText error sx={{ mt: 1 }}>
                {error}
              </FormHelperText>
            )}
            {question.helperText && !error && (
              <FormHelperText sx={{ mt: 1 }}>
                {question.helperText}
              </FormHelperText>
            )}
          </Box>
        );

      case "date":
        return (
          <TextField
            fullWidth
            label={question.label}
            type="date"
            value={value || ""}
            onChange={(e) => handleChange(question.field, e.target.value)}
            error={!!error}
            helperText={error || question.helperText}
            required={question.required}
            InputLabelProps={{
              shrink: true,
            }}
            inputProps={{
              max: new Date().toISOString().split("T")[0], // Prevent future dates
            }}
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
        );

      default:
        return (
          <TextField
            fullWidth
            label={question.label}
            type={question.type}
            value={value}
            onChange={(e) => handleChange(question.field, e.target.value)}
            error={!!error}
            helperText={error || question.helperText}
            required={question.required}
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
        );
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: `linear-gradient(135deg, ${alpha(
          GRADIENT_START,
          0.05
        )} 0%, ${alpha(GRADIENT_END, 0.02)} 100%)`,
        py: { xs: 4, md: 6 },
      }}
    >
      <Container maxWidth="md">
        {/* Header */}
        <Box textAlign="center" mb={5}>
          <Typography
            variant="h3"
            fontWeight="800"
            sx={{
              mb: 2,
              fontSize: { xs: "2rem", md: "2.5rem" },
              background: `linear-gradient(135deg, ${GRADIENT_START} 0%, ${GRADIENT_END} 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Create Your Account
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Sign up as a donor or recipient and help save lives
          </Typography>
        </Box>

        {/* Role Selection */}
        {!role && (
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={3}
            justifyContent="center"
          >
            <Card
              elevation={0}
              sx={{
                flex: 1,
                textAlign: "center",
                p: 5,
                cursor: "pointer",
                borderRadius: 4,
                border: `2px solid ${alpha(ACCENT_COLOR, 0.2)}`,
                background: "#fff",
                transition: "all 0.3s ease-in-out",
                "&:hover": {
                  transform: "translateY(-8px)",
                  boxShadow: `0 12px 40px ${alpha(ACCENT_COLOR, 0.15)}`,
                  borderColor: ACCENT_COLOR,
                },
              }}
              onClick={() => setRole("donor")}
            >
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 80,
                  height: 80,
                  borderRadius: "20px",
                  background: `linear-gradient(135deg, ${alpha(
                    ACCENT_COLOR,
                    0.1
                  )}, ${alpha(ACCENT_COLOR, 0.05)})`,
                  mb: 3,
                  border: `2px solid ${alpha(ACCENT_COLOR, 0.2)}`,
                }}
              >
                <VolunteerActivismIcon
                  sx={{ fontSize: 40, color: ACCENT_COLOR }}
                />
              </Box>
              <Typography variant="h5" fontWeight="700" gutterBottom>
                I'm a Donor
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Register as a donor and give the gift of life
              </Typography>
            </Card>

            <Card
              elevation={0}
              sx={{
                flex: 1,
                textAlign: "center",
                p: 5,
                cursor: "pointer",
                borderRadius: 4,
                border: `2px solid ${alpha("#E91E63", 0.2)}`,
                background: "#fff",
                transition: "all 0.3s ease-in-out",
                "&:hover": {
                  transform: "translateY(-8px)",
                  boxShadow: `0 12px 40px ${alpha("#E91E63", 0.15)}`,
                  borderColor: "#E91E63",
                },
              }}
              onClick={() => setRole("recipient")}
            >
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 80,
                  height: 80,
                  borderRadius: "20px",
                  background: `linear-gradient(135deg, ${alpha(
                    "#E91E63",
                    0.1
                  )}, ${alpha("#E91E63", 0.05)})`,
                  mb: 3,
                  border: `2px solid ${alpha("#E91E63", 0.2)}`,
                }}
              >
                <FavoriteIcon sx={{ fontSize: 40, color: "#E91E63" }} />
              </Box>
              <Typography variant="h5" fontWeight="700" gutterBottom>
                I'm a Recipient
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Create a recipient profile to share your story and get connected
              </Typography>
            </Card>
          </Stack>
        )}

        {/* Question Flow */}
        {role && step < currentQuestions.length && (
          <Card
            elevation={0}
            sx={{
              mt: 5,
              borderRadius: 4,
              border: `1px solid ${alpha(ACCENT_COLOR, 0.1)}`,
              background: "#fff",
            }}
          >
            <CardContent sx={{ p: { xs: 3, md: 5 } }}>
              <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                <IconButton
                  onClick={handleBack}
                  sx={{
                    border: `1px solid ${alpha(ACCENT_COLOR, 0.2)}`,
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.08),
                    },
                  }}
                >
                  <ArrowBackIcon />
                </IconButton>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h5" fontWeight="700" gutterBottom>
                    {role === "donor"
                      ? "Donor Registration"
                      : "Recipient Registration"}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Step {step + 1} of {currentQuestions.length}
                  </Typography>
                </Box>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={progress}
                sx={{
                  mb: 4,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: alpha(ACCENT_COLOR, 0.1),
                  "& .MuiLinearProgress-bar": {
                    background: `linear-gradient(90deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                  },
                }}
              />
              <Box sx={{ mb: 4 }}>{renderField(currentQuestions[step])}</Box>
              <Stack direction="row" justifyContent="flex-end" spacing={2}>
                <Button
                  onClick={handleBack}
                  sx={{
                    textTransform: "none",
                    fontWeight: 600,
                    color: "text.secondary",
                  }}
                >
                  Back
                </Button>
                <Button
                  variant="contained"
                  onClick={handleNext}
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
                  {step === currentQuestions.length - 1 ? "Continue" : "Next"}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        )}

        {/* Email + Password Step */}
        {role && step === currentQuestions.length && (
          <Card
            elevation={0}
            sx={{
              mt: 5,
              borderRadius: 4,
              border: `1px solid ${alpha(ACCENT_COLOR, 0.1)}`,
              background: "#fff",
            }}
          >
            <CardContent sx={{ p: { xs: 3, md: 5 } }}>
              <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                <IconButton
                  onClick={() => setStep(currentQuestions.length - 1)}
                  sx={{
                    border: `1px solid ${alpha(ACCENT_COLOR, 0.2)}`,
                    "&:hover": {
                      backgroundColor: alpha(ACCENT_COLOR, 0.08),
                    },
                  }}
                >
                  <ArrowBackIcon />
                </IconButton>
                <Typography variant="h5" fontWeight="700">
                  Create Login Credentials
                </Typography>
              </Stack>

              {submitError && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {submitError}
                </Alert>
              )}

              <Stack spacing={3}>
                <TextField
                  label="Email"
                  type="email"
                  fullWidth
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  error={!!emailError}
                  helperText={emailError}
                  required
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
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  fullWidth
                  value={password}
                  onChange={(e) => handlePasswordChange(e.target.value)}
                  error={!!passwordError}
                  helperText={
                    passwordError ||
                    "Must be at least 8 characters with uppercase, lowercase, and number"
                  }
                  required
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          sx={{
                            color: ACCENT_COLOR,
                            "&:hover": {
                              color: GRADIENT_END,
                            },
                          }}
                        >
                          {showPassword ? (
                            <VisibilityOffIcon />
                          ) : (
                            <VisibilityIcon />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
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
                  label="Confirm Password"
                  type={showConfirmPassword ? "text" : "password"}
                  fullWidth
                  value={confirmPassword}
                  onChange={(e) => handleConfirmPasswordChange(e.target.value)}
                  error={!!confirmPasswordError}
                  helperText={confirmPasswordError}
                  required
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          edge="end"
                          sx={{
                            color: ACCENT_COLOR,
                            "&:hover": {
                              color: GRADIENT_END,
                            },
                          }}
                        >
                          {showConfirmPassword ? (
                            <VisibilityOffIcon />
                          ) : (
                            <VisibilityIcon />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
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
                <Button
                  variant="contained"
                  onClick={handleSignup}
                  size="large"
                  sx={{
                    borderRadius: 3,
                    py: 1.5,
                    background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: "1.1rem",
                    boxShadow: `0 4px 12px ${alpha(ACCENT_COLOR, 0.4)}`,
                    "&:hover": {
                      background: `linear-gradient(135deg, #1565C0, #1976D2)`,
                      boxShadow: `0 6px 16px ${alpha(ACCENT_COLOR, 0.5)}`,
                      transform: "translateY(-2px)",
                    },
                    transition: "all 0.3s ease-in-out",
                  }}
                >
                  Sign Up
                </Button>
                <Divider sx={{ my: 2 }}>OR</Divider>
                <Button
                  variant="outlined"
                  onClick={handleGoogleSignup}
                  size="large"
                  sx={{
                    borderRadius: 3,
                    py: 1.5,
                    borderWidth: 2,
                    borderColor: ACCENT_COLOR,
                    color: ACCENT_COLOR,
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: "1.1rem",
                    "&:hover": {
                      borderWidth: 2,
                      borderColor: ACCENT_COLOR,
                      backgroundColor: alpha(ACCENT_COLOR, 0.08),
                      transform: "translateY(-2px)",
                    },
                    transition: "all 0.3s ease-in-out",
                  }}
                >
                  Continue with Google
                </Button>
              </Stack>
            </CardContent>
          </Card>
        )}

        {/* Success Dialog */}
        <Dialog
          open={showSuccessDialog}
          onClose={handleCloseSuccessDialog}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 4,
              p: 2,
            },
          }}
        >
          <DialogContent>
            <Box
              sx={{
                textAlign: "center",
                py: 3,
              }}
            >
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 100,
                  height: 100,
                  borderRadius: "50%",
                  background: `linear-gradient(135deg, ${alpha(
                    ACCENT_COLOR,
                    0.1
                  )}, ${alpha(GRADIENT_END, 0.1)})`,
                  mb: 3,
                  border: `3px solid ${alpha(ACCENT_COLOR, 0.3)}`,
                }}
              >
                <CheckCircleIcon
                  sx={{
                    fontSize: 60,
                    color: ACCENT_COLOR,
                  }}
                />
              </Box>
              <Typography
                variant="h4"
                fontWeight="800"
                gutterBottom
                sx={{
                  mb: 2,
                  background: `linear-gradient(135deg, ${GRADIENT_START} 0%, ${GRADIENT_END} 100%)`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Congratulations!
              </Typography>
              <Typography
                variant="h6"
                color="text.secondary"
                sx={{ mb: 1, fontWeight: 500 }}
              >
                You've Made the First Step
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                {role === "donor"
                  ? "Thank you for registering as a donor. Your willingness to give the gift of life is truly inspiring."
                  : "Thank you for creating your recipient profile. We're here to help connect you with potential donors."}
              </Typography>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button
              variant="contained"
              onClick={handleCloseSuccessDialog}
              fullWidth
              size="large"
              sx={{
                borderRadius: 3,
                py: 1.5,
                background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                textTransform: "none",
                fontWeight: 700,
                fontSize: "1.1rem",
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
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default Signup;
