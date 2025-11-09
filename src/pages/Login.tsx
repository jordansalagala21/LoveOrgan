import React, { useState } from "react";
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Stack,
  Card,
  CardContent,
  Divider,
} from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import { useNavigate } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

const ACCENT_COLOR = "#1976D2";

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSignIn = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));
      const data = userDoc.data();
      if (data?.role === "donor") navigate("/donor-dashboard");
      else navigate("/recipient-dashboard");
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const userDoc = await getDoc(doc(db, "users", result.user.uid));
      const data = userDoc.data();
      if (data?.role === "donor") navigate("/donor-dashboard");
      else navigate("/recipient-dashboard");
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 10 }}>
      <Card
        elevation={3}
        sx={{
          borderRadius: 4,
          p: 4,
          backgroundColor: "#fff",
        }}
      >
        <CardContent>
          <Box textAlign="center" mb={4}>
            <FavoriteIcon sx={{ fontSize: 40, color: ACCENT_COLOR, mb: 1 }} />
            <Typography variant="h5" fontWeight="bold">
              Love, Organ
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Welcome back! Please sign in to continue.
            </Typography>
          </Box>

          <Stack spacing={3}>
            <TextField
              label="Email"
              type="email"
              fullWidth
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <TextField
              label="Password"
              type="password"
              fullWidth
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button
              variant="contained"
              onClick={handleSignIn}
              sx={{
                borderRadius: 5,
                textTransform: "none",
                py: 1.3,
                backgroundColor: ACCENT_COLOR,
              }}
            >
              Sign In
            </Button>
            <Divider>OR</Divider>
            <Button
              variant="outlined"
              onClick={handleGoogleSignIn}
              sx={{
                borderRadius: 5,
                textTransform: "none",
                py: 1.2,
                borderColor: ACCENT_COLOR,
                color: ACCENT_COLOR,
              }}
            >
              Continue with Google
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Container>
  );
};

export default Login;
