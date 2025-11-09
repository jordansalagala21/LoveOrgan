import React from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  Button,
  Stack,
  Card,
  CardContent,
  alpha,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import FavoriteIcon from "@mui/icons-material/Favorite";
import LoginIcon from "@mui/icons-material/Login";
import HowToRegIcon from "@mui/icons-material/HowToReg";
import InsightsIcon from "@mui/icons-material/Insights";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import PeopleIcon from "@mui/icons-material/People";
import ScienceIcon from "@mui/icons-material/Science";
import BloodtypeIcon from "@mui/icons-material/Bloodtype";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

const ACCENT_COLOR = "#1976D2";
const GRADIENT_START = "#1976D2";
const GRADIENT_END = "#42A5F5";

const Home: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: "#ffffff",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Navbar */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(10px)",
          color: "#000",
          borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
        }}
      >
        <Toolbar
          sx={{
            justifyContent: "space-between",
            maxWidth: "1400px",
            mx: "auto",
            width: "100%",
            py: 1,
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 40,
                height: 40,
                borderRadius: "12px",
                background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                boxShadow: `0 4px 12px ${alpha(ACCENT_COLOR, 0.3)}`,
              }}
            >
              <FavoriteIcon sx={{ color: "#fff", fontSize: 24 }} />
            </Box>
            <Typography
              variant="h5"
              fontWeight="700"
              sx={{
                background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Love, Organ
            </Typography>
          </Stack>

          <Stack direction="row" spacing={2}>
            <Button
              variant="outlined"
              startIcon={<LoginIcon />}
              onClick={() => navigate("/login")}
              sx={{
                borderRadius: 3,
                textTransform: "none",
                borderColor: alpha(ACCENT_COLOR, 0.5),
                color: ACCENT_COLOR,
                fontWeight: 600,
                px: 3,
                "&:hover": {
                  borderColor: ACCENT_COLOR,
                  backgroundColor: alpha(ACCENT_COLOR, 0.08),
                  transform: "translateY(-1px)",
                },
                transition: "all 0.2s ease-in-out",
              }}
            >
              Sign In
            </Button>
            <Button
              variant="contained"
              startIcon={<HowToRegIcon />}
              onClick={() => navigate("/signup")}
              sx={{
                borderRadius: 3,
                textTransform: "none",
                background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                fontWeight: 600,
                px: 3,
                boxShadow: `0 4px 12px ${alpha(ACCENT_COLOR, 0.4)}`,
                "&:hover": {
                  background: `linear-gradient(135deg, #1565C0, #1976D2)`,
                  boxShadow: `0 6px 16px ${alpha(ACCENT_COLOR, 0.5)}`,
                  transform: "translateY(-2px)",
                },
                transition: "all 0.2s ease-in-out",
              }}
            >
              Sign Up
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Hero Section */}
      <Box
        sx={{
          position: "relative",
          textAlign: "center",
          py: { xs: 10, md: 16 },
          px: 2,
          background: `linear-gradient(135deg, ${alpha(
            GRADIENT_START,
            0.05
          )} 0%, ${alpha(GRADIENT_END, 0.02)} 100%)`,
          overflow: "hidden",
          "&::before": {
            content: '""',
            position: "absolute",
            top: "-50%",
            right: "-10%",
            width: "600px",
            height: "600px",
            borderRadius: "50%",
            background: `radial-gradient(circle, ${alpha(
              GRADIENT_START,
              0.1
            )} 0%, transparent 70%)`,
            zIndex: 0,
          },
          "&::after": {
            content: '""',
            position: "absolute",
            bottom: "-30%",
            left: "-10%",
            width: "500px",
            height: "500px",
            borderRadius: "50%",
            background: `radial-gradient(circle, ${alpha(
              GRADIENT_END,
              0.08
            )} 0%, transparent 70%)`,
            zIndex: 0,
          },
        }}
      >
        <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              px: 3,
              py: 1,
              mb: 4,
              borderRadius: 5,
              backgroundColor: alpha(ACCENT_COLOR, 0.1),
              border: `1px solid ${alpha(ACCENT_COLOR, 0.2)}`,
            }}
          >
            <LocalHospitalIcon sx={{ color: ACCENT_COLOR, fontSize: 20 }} />
            <Typography
              variant="body2"
              sx={{ color: ACCENT_COLOR, fontWeight: 600 }}
            >
              Trusted by thousands of donors and recipients
            </Typography>
          </Box>
          <Typography
            variant="h2"
            fontWeight="800"
            sx={{
              mb: 3,
              fontSize: { xs: "2.5rem", md: "3.5rem", lg: "4rem" },
              lineHeight: 1.2,
              background: `linear-gradient(135deg, ${GRADIENT_START} 0%, ${GRADIENT_END} 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Give Life. Receive Hope.
          </Typography>
          <Typography
            variant="h6"
            sx={{
              mb: 5,
              maxWidth: 800,
              mx: "auto",
              color: "text.secondary",
              lineHeight: 1.7,
              fontSize: { xs: "1rem", md: "1.25rem" },
            }}
          >
            Love, Organ bridges the gap between donors and recipients with
            compassion, transparency, and technology — making every donation
            safer and more personal.
          </Typography>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            justifyContent="center"
            alignItems="center"
          >
            <Button
              variant="contained"
              size="large"
              sx={{
                borderRadius: 3,
                px: 5,
                py: 1.8,
                background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                fontWeight: 700,
                fontSize: "1.1rem",
                textTransform: "none",
                boxShadow: `0 8px 24px ${alpha(ACCENT_COLOR, 0.4)}`,
                "&:hover": {
                  background: `linear-gradient(135deg, #1565C0, #1976D2)`,
                  boxShadow: `0 12px 32px ${alpha(ACCENT_COLOR, 0.5)}`,
                  transform: "translateY(-2px)",
                },
                transition: "all 0.3s ease-in-out",
              }}
              onClick={() => navigate("/signup")}
            >
              Get Started
            </Button>
            <Button
              variant="outlined"
              size="large"
              sx={{
                borderRadius: 3,
                px: 5,
                py: 1.8,
                borderWidth: 2,
                borderColor: ACCENT_COLOR,
                color: ACCENT_COLOR,
                fontWeight: 700,
                fontSize: "1.1rem",
                textTransform: "none",
                "&:hover": {
                  borderWidth: 2,
                  borderColor: ACCENT_COLOR,
                  backgroundColor: alpha(ACCENT_COLOR, 0.08),
                  transform: "translateY(-2px)",
                },
                transition: "all 0.3s ease-in-out",
              }}
              onClick={() => navigate("/login")}
            >
              Learn More
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* What We Do Section */}
      <Box
        sx={{
          background: `linear-gradient(180deg, #ffffff 0%, ${alpha(
            GRADIENT_START,
            0.02
          )} 100%)`,
          py: { xs: 8, md: 12 },
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center", mb: 8 }}>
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
              What Makes Love, Organ Different
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ maxWidth: 600, mx: "auto", fontSize: "1.1rem" }}
            >
              Innovative features that make organ donation safer, more
              transparent, and more meaningful
            </Typography>
          </Box>

          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={4}
            justifyContent="center"
            alignItems="stretch"
          >
            {[
              {
                icon: <VerifiedUserIcon />,
                title: "Verified Recipient Profiles",
                text: "We create transparent recipient profiles with real stories, verified medical data, and urgency levels — building trust between donors and recipients.",
                color: "#1976D2",
              },
              {
                icon: <InsightsIcon />,
                title: "Smart Compatibility Matching",
                text: "Our system analyzes health metrics and blood data to calculate compatibility and ensure the donation is safe for both donor and recipient.",
                color: "#42A5F5",
              },
              {
                icon: <FavoriteBorderIcon />,
                title: "Empathy Meets Data",
                text: "We combine emotional storytelling with smart insights — showing not just who needs help, but how donors can safely make the biggest impact.",
                color: "#E91E63",
              },
            ].map((item, index) => (
              <Card
                key={index}
                elevation={0}
                sx={{
                  flex: 1,
                  borderRadius: 4,
                  textAlign: "center",
                  p: 4,
                  backgroundColor: "#fff",
                  border: `1px solid ${alpha(item.color, 0.1)}`,
                  transition: "all 0.3s ease-in-out",
                  position: "relative",
                  overflow: "hidden",
                  "&::before": {
                    content: '""',
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: "4px",
                    background: `linear-gradient(90deg, ${item.color}, ${alpha(
                      item.color,
                      0.5
                    )})`,
                  },
                  "&:hover": {
                    transform: "translateY(-8px)",
                    boxShadow: `0 12px 40px ${alpha(item.color, 0.15)}`,
                    borderColor: alpha(item.color, 0.3),
                  },
                }}
              >
                <CardContent sx={{ p: 0 }}>
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 80,
                      height: 80,
                      borderRadius: "20px",
                      background: `linear-gradient(135deg, ${alpha(
                        item.color,
                        0.1
                      )}, ${alpha(item.color, 0.05)})`,
                      mb: 3,
                      border: `2px solid ${alpha(item.color, 0.2)}`,
                    }}
                  >
                    {React.cloneElement(item.icon, {
                      sx: { fontSize: 40, color: item.color },
                    })}
                  </Box>
                  <Typography
                    variant="h5"
                    fontWeight="700"
                    gutterBottom
                    sx={{ mb: 2, color: "#111" }}
                  >
                    {item.title}
                  </Typography>
                  <Typography
                    color="text.secondary"
                    sx={{ lineHeight: 1.7, fontSize: "1rem" }}
                  >
                    {item.text}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </Container>
      </Box>

      {/* How Compatibility Works Section */}
      <Box
        sx={{
          py: { xs: 8, md: 12 },
          background: `linear-gradient(180deg, ${alpha(
            GRADIENT_START,
            0.02
          )} 0%, #ffffff 100%)`,
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center", mb: 8 }}>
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
              How We Match Donors & Recipients
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ maxWidth: 700, mx: "auto", fontSize: "1.1rem" }}
            >
              Our smart matching system ensures safe and compatible organ
              donations through advanced blood type analysis and organ
              compatibility checks
            </Typography>
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 4,
              mb: 6,
            }}
          >
            {/* Blood Compatibility Card */}
            <Card
              elevation={0}
              sx={{
                borderRadius: 4,
                p: 4,
                backgroundColor: "#fff",
                border: `2px solid ${alpha(ACCENT_COLOR, 0.1)}`,
                transition: "all 0.3s ease-in-out",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: `0 12px 40px ${alpha(ACCENT_COLOR, 0.15)}`,
                  borderColor: alpha(ACCENT_COLOR, 0.3),
                },
              }}
            >
              <Stack spacing={3}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                  }}
                >
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      background: `linear-gradient(135deg, ${alpha(
                        "#E91E63",
                        0.1
                      )}, ${alpha("#E91E63", 0.05)})`,
                    }}
                  >
                    <BloodtypeIcon sx={{ fontSize: 40, color: "#E91E63" }} />
                  </Box>
                  <Box>
                    <Typography variant="h5" fontWeight="700">
                      Blood Type Compatibility
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      The foundation of safe matching
                    </Typography>
                  </Box>
                </Box>

                <Stack spacing={2}>
                  <Box>
                    <Typography variant="subtitle2" fontWeight="700" mb={1}>
                      Perfect Match (100%)
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Same blood type = highest compatibility score
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="subtitle2" fontWeight="700" mb={1}>
                      Universal Donor (90%)
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      O- can donate to all blood types
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="subtitle2" fontWeight="700" mb={1}>
                      Compatible Types (70-85%)
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      O+ → All positive types (85%)
                      <br />
                      A- → A+ and A- (80%)
                      <br />
                      B- → B+ and B- (80%)
                      <br />
                      A+ → A+ and AB+ (75%)
                      <br />
                      B+ → B+ and AB+ (75%)
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="subtitle2" fontWeight="700" mb={1}>
                      Special Cases (70%)
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      AB- → AB+ and AB- (70%)
                      <br />
                      AB+ → AB+ only (70%)
                    </Typography>
                  </Box>
                </Stack>
              </Stack>
            </Card>

            {/* Organ Match Card */}
            <Card
              elevation={0}
              sx={{
                borderRadius: 4,
                p: 4,
                backgroundColor: "#fff",
                border: `2px solid ${alpha(ACCENT_COLOR, 0.1)}`,
                transition: "all 0.3s ease-in-out",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: `0 12px 40px ${alpha(ACCENT_COLOR, 0.15)}`,
                  borderColor: alpha(ACCENT_COLOR, 0.3),
                },
              }}
            >
              <Stack spacing={3}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                  }}
                >
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      background: `linear-gradient(135deg, ${alpha(
                        ACCENT_COLOR,
                        0.1
                      )}, ${alpha(ACCENT_COLOR, 0.05)})`,
                    }}
                  >
                    <LocalHospitalIcon
                      sx={{ fontSize: 40, color: ACCENT_COLOR }}
                    />
                  </Box>
                  <Box>
                    <Typography variant="h5" fontWeight="700">
                      Organ Matching
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Ensuring the right organ for the right need
                    </Typography>
                  </Box>
                </Box>

                <Stack spacing={2}>
                  <Box>
                    <Typography variant="subtitle2" fontWeight="700" mb={1}>
                      Primary Requirement
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Donors must specify which organs they're willing to
                      donate. Recipients must need one of those organs for a
                      match to occur.
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="subtitle2" fontWeight="700" mb={1}>
                      Matching Process
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      1. Check if donor's available organs match recipient's
                      need
                      <br />
                      2. Calculate blood type compatibility score
                      <br />
                      3. Sort matches by compatibility (highest first)
                      <br />
                      4. Consider medical urgency for final ranking
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="subtitle2" fontWeight="700" mb={1}>
                      Safety First
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Only compatible matches are shown. Incompatible blood
                      types are automatically filtered out to ensure donor and
                      recipient safety.
                    </Typography>
                  </Box>
                </Stack>
              </Stack>
            </Card>
          </Box>

          {/* How It Works Flow */}
          <Card
            elevation={0}
            sx={{
              borderRadius: 4,
              p: 4,
              backgroundColor: `linear-gradient(135deg, ${alpha(
                GRADIENT_START,
                0.05
              )}, ${alpha(GRADIENT_END, 0.02)})`,
              border: `1px solid ${alpha(ACCENT_COLOR, 0.1)}`,
            }}
          >
            <Typography
              variant="h5"
              fontWeight="700"
              textAlign="center"
              mb={4}
              sx={{
                background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              The Matching Process
            </Typography>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  md: "repeat(4, 1fr)",
                },
                gap: 3,
              }}
            >
              {[
                {
                  step: "1",
                  title: "Profile Creation",
                  description:
                    "Donors and recipients create detailed profiles with blood type, medical history, and organ needs.",
                  icon: <PeopleIcon />,
                },
                {
                  step: "2",
                  title: "Organ Matching",
                  description:
                    "System checks if donor's available organs match recipient's required organ.",
                  icon: <LocalHospitalIcon />,
                },
                {
                  step: "3",
                  title: "Blood Analysis",
                  description:
                    "Advanced algorithm calculates blood type compatibility score (0-100%).",
                  icon: <ScienceIcon />,
                },
                {
                  step: "4",
                  title: "Smart Ranking",
                  description:
                    "Matches are sorted by compatibility and urgency, showing best matches first.",
                  icon: <CheckCircleIcon />,
                },
              ].map((item, index) => (
                <Box
                  key={index}
                  sx={{
                    textAlign: "center",
                    position: "relative",
                  }}
                >
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 60,
                      height: 60,
                      borderRadius: "50%",
                      background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: "1.5rem",
                      mb: 2,
                      boxShadow: `0 4px 12px ${alpha(ACCENT_COLOR, 0.3)}`,
                    }}
                  >
                    {item.step}
                  </Box>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      background: alpha(ACCENT_COLOR, 0.05),
                      display: "inline-flex",
                      mb: 2,
                    }}
                  >
                    {React.cloneElement(item.icon, {
                      sx: { fontSize: 32, color: ACCENT_COLOR },
                    })}
                  </Box>
                  <Typography
                    variant="h6"
                    fontWeight="700"
                    gutterBottom
                    sx={{ mb: 1 }}
                  >
                    {item.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ lineHeight: 1.6 }}
                  >
                    {item.description}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Card>
        </Container>
      </Box>

      {/* Get Started Section */}
      <Box
        sx={{
          position: "relative",
          py: { xs: 10, md: 14 },
          textAlign: "center",
          background: `linear-gradient(135deg, ${GRADIENT_START} 0%, ${GRADIENT_END} 100%)`,
          overflow: "hidden",
          "&::before": {
            content: '""',
            position: "absolute",
            top: "-50%",
            right: "-20%",
            width: "800px",
            height: "800px",
            borderRadius: "50%",
            background: `radial-gradient(circle, ${alpha(
              "#fff",
              0.1
            )} 0%, transparent 70%)`,
            zIndex: 0,
          },
          "&::after": {
            content: '""',
            position: "absolute",
            bottom: "-50%",
            left: "-20%",
            width: "700px",
            height: "700px",
            borderRadius: "50%",
            background: `radial-gradient(circle, ${alpha(
              "#fff",
              0.08
            )} 0%, transparent 70%)`,
            zIndex: 0,
          },
        }}
      >
        <Container maxWidth="md" sx={{ position: "relative", zIndex: 1 }}>
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              px: 3,
              py: 1,
              mb: 3,
              borderRadius: 5,
              backgroundColor: alpha("#fff", 0.2),
              backdropFilter: "blur(10px)",
            }}
          >
            <PeopleIcon sx={{ color: "#fff", fontSize: 20 }} />
            <Typography variant="body2" sx={{ color: "#fff", fontWeight: 600 }}>
              Join thousands making a difference
            </Typography>
          </Box>
          <Typography
            variant="h3"
            fontWeight="800"
            sx={{
              mb: 3,
              color: "#fff",
              fontSize: { xs: "2rem", md: "2.75rem" },
            }}
          >
            Join the Movement to Save Lives
          </Typography>
          <Typography
            variant="h6"
            sx={{
              mb: 5,
              color: alpha("#fff", 0.9),
              maxWidth: 600,
              mx: "auto",
              lineHeight: 1.7,
              fontSize: { xs: "1rem", md: "1.2rem" },
            }}
          >
            Create your donor or recipient account today. Together, we can
            connect stories, science, and compassion — to make every organ
            count.
          </Typography>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="center"
            spacing={2}
          >
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate("/signup")}
              sx={{
                borderRadius: 3,
                px: 5,
                py: 1.8,
                backgroundColor: "#fff",
                color: ACCENT_COLOR,
                textTransform: "none",
                fontWeight: 700,
                fontSize: "1.1rem",
                boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
                "&:hover": {
                  backgroundColor: alpha("#fff", 0.95),
                  boxShadow: "0 12px 32px rgba(0,0,0,0.3)",
                  transform: "translateY(-2px)",
                },
                transition: "all 0.3s ease-in-out",
              }}
            >
              Sign Up Now
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate("/login")}
              sx={{
                borderRadius: 3,
                px: 5,
                py: 1.8,
                borderWidth: 2,
                borderColor: "#fff",
                color: "#fff",
                textTransform: "none",
                fontWeight: 700,
                fontSize: "1.1rem",
                "&:hover": {
                  borderWidth: 2,
                  borderColor: "#fff",
                  backgroundColor: alpha("#fff", 0.1),
                  transform: "translateY(-2px)",
                },
                transition: "all 0.3s ease-in-out",
              }}
            >
              Sign In
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* Footer */}
      <Box
        sx={{
          py: 5,
          textAlign: "center",
          backgroundColor: "#1a1a1a",
          borderTop: `1px solid ${alpha("#fff", 0.1)}`,
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            justifyContent="center"
            alignItems="center"
            mb={3}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <FavoriteIcon sx={{ color: ACCENT_COLOR, fontSize: 24 }} />
              <Typography
                variant="h6"
                fontWeight="700"
                sx={{
                  color: "#fff",
                  background: `linear-gradient(135deg, ${GRADIENT_START}, ${GRADIENT_END})`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Love, Organ
              </Typography>
            </Box>
          </Stack>
          <Typography
            variant="body2"
            sx={{
              color: alpha("#fff", 0.7),
              fontSize: "0.95rem",
            }}
          >
            © {new Date().getFullYear()} Love, Organ — Built with ❤️ for those
            who give and those who hope.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;
