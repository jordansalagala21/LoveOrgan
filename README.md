# Love, Organ

A modern, compassionate platform connecting organ donors with recipients in need, making the organ donation process more transparent, accessible, and meaningful.

![Love, Organ](https://img.shields.io/badge/Status-In%20Development-blue)
![React](https://img.shields.io/badge/React-19.1.1-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?logo=typescript)
![Firebase](https://img.shields.io/badge/Firebase-12.5.0-FFCA28?logo=firebase)

---

## Inspiration

The inspiration for **Love, Organ** came from recognizing the critical gap in organ donation systems. Every day, thousands of people wait on transplant lists, while potential donors often don't know how to help or who needs their help. Traditional organ donation systems can feel impersonal and disconnected.

We wanted to create a platform that:
- **Humanizes the process** by connecting donors directly with recipients through stories and profiles
- **Builds trust** through transparency and verified medical information
- **Makes matching smarter** using data-driven compatibility algorithms
- **Empowers individuals** to make informed decisions about organ donation

The name "Love, Organ" reflects our belief that organ donation is fundamentally an act of love and compassion—connecting strangers through the gift of life.

---

## What it does

**Love, Organ** is a comprehensive organ donor-recipient matching platform that:

### For Recipients:
- **Create detailed profiles** with medical information, urgency levels, and personal stories
- **Upload photo galleries** to share their journey and build connections
- **Receive AI-powered guidance** and support throughout their waiting period
- **View compatible donors** matched based on blood type and organ compatibility
- **Track profile completion** with helpful prompts for missing information

### For Donors:
- **Register as a donor** with comprehensive health profiles
- **View compatible recipients** ranked by compatibility score and urgency
- **See recipient stories** to understand the impact of their potential donation
- **Contact recipients directly** via email with pre-filled, professional messages
- **Access success stories** from other donors to feel inspired and informed
- **Edit profiles** anytime to keep information current

### Key Features:
- 🔐 **Secure Authentication** - Firebase Authentication with email/password and Google Sign-In
- 🧬 **Smart Matching Algorithm** - Blood type compatibility scoring (0-100%) with organ matching
- 📊 **Compatibility Scoring** - Advanced algorithm considering:
  - Perfect blood type matches (100%)
  - Universal donor compatibility (O- = 90%)
  - Compatible type variations (70-85%)
  - Organ availability matching
- 🎨 **Modern UI/UX** - Beautiful, responsive design with Material-UI components
- 📸 **Photo Galleries** - Recipients can share multiple photos of their journey
- 🤖 **AI Guidance** - Personalized recommendations and support (OpenAI integration)
- 📧 **Direct Communication** - Email integration for donor-recipient contact
- 📱 **Fully Responsive** - Works seamlessly on desktop, tablet, and mobile devices

---

## How we built it

### Frontend Stack:
- **React 19.1.1** - Modern React with hooks and functional components
- **TypeScript 5.9.3** - Type-safe development
- **Vite 7.1.7** - Fast build tool and dev server
- **Material-UI (MUI) 7.3.5** - Comprehensive component library
- **React Router DOM 7.9.5** - Client-side routing

### Backend & Services:
- **Firebase Authentication** - Secure user authentication
- **Cloud Firestore** - NoSQL database for user profiles and data
- **Firebase Storage** - Image storage for profile pictures and photo galleries
- **OpenAI API** - AI-powered guidance and recommendations (optional)

### Key Technical Implementations:

#### 1. **Compatibility Matching Algorithm**
```typescript
// Blood type compatibility scoring
- Perfect match (same type): 100%
- Universal donor (O-): 90%
- Compatible types: 70-85%
- Special cases (AB types): 70%
```

#### 2. **Dynamic Form System**
- Multi-step form with progress tracking
- Role-based question flows (donor vs recipient)
- Comprehensive validation
- Dropdown menus for standardized data entry

#### 3. **Real-time Data Management**
- Firestore real-time updates
- Optimistic UI updates
- Error handling and retry logic

#### 4. **Image Upload System**
- Firebase Storage integration
- Multiple photo upload support
- Image optimization and validation
- Unique filename generation

#### 5. **AI Integration**
- Configurable AI API endpoints
- Fallback to intelligent default guidance
- JSON and text response parsing
- Error handling and retry mechanisms

### Project Structure:
```
love-organ/
├── src/
│   ├── pages/
│   │   ├── Home.tsx              # Landing page with features
│   │   ├── Login.tsx              # Authentication
│   │   ├── SignUp.tsx             # User registration
│   │   ├── DonorDashboard.tsx     # Donor interface
│   │   └── RecipientDashboard.tsx # Recipient interface
│   ├── firebase.ts                # Firebase configuration
│   └── App.tsx                    # Main app component
├── public/                        # Static assets
└── README.md                      # This file
```

---

## Challenges we ran into

### 1. **Complex Compatibility Algorithm**
**Challenge:** Implementing accurate blood type compatibility rules while maintaining code readability.

**Solution:** Created a dedicated `checkBloodCompatibility` function with clear conditional logic for each blood type combination, making it easy to understand and maintain.

### 2. **Dynamic Form Generation**
**Challenge:** Building a flexible form system that adapts to different user roles (donor vs recipient) with varying questions.

**Solution:** Implemented a `Question` interface and `renderField` function that dynamically generates form fields based on type (text, select, multiselect, date, etc.), allowing easy modification and extension.

### 3. **Image Upload & Storage**
**Challenge:** Handling Firebase Storage uploads with proper error handling and user feedback.

**Solution:** 
- Added comprehensive file validation (type, size)
- Implemented unique filename generation using timestamps
- Created detailed error messages for different failure scenarios
- Added loading states and progress indicators

### 4. **State Management Complexity**
**Challenge:** Managing complex state across multiple components (user data, recipients, compatibility scores, UI states).

**Solution:** Used React hooks (`useState`, `useEffect`) strategically, with clear separation of concerns and proper data flow.

### 5. **Responsive Design**
**Challenge:** Ensuring the UI looks great and functions well across all device sizes.

**Solution:** 
- Used Material-UI's responsive breakpoints (`xs`, `sm`, `md`, `lg`)
- Replaced deprecated `Grid` components with CSS Grid using `Box` components
- Tested on multiple screen sizes and adjusted layouts accordingly

### 6. **AI API Integration**
**Challenge:** Integrating external AI services with proper error handling and fallbacks.

**Solution:** 
- Created a flexible `getAIGuidance` function that supports multiple API endpoints
- Implemented intelligent default guidance as a fallback
- Added comprehensive error handling with user-friendly messages
- Made API configuration optional via environment variables

### 7. **Data Consistency**
**Challenge:** Ensuring data consistency when users update profiles (e.g., BMI recalculation when height/weight changes).

**Solution:** Implemented automatic BMI calculation on profile updates and ensured all related data is recalculated and stored consistently.

---

## Accomplishments that we're proud of

### 🎨 **Beautiful, Modern UI**
- Created a cohesive design system with gradients, glassmorphism effects, and smooth animations
- Implemented a responsive layout that works flawlessly on all devices
- Built intuitive user flows with clear visual hierarchy

### 🧠 **Smart Matching System**
- Developed a sophisticated compatibility algorithm that accurately scores matches
- Implemented intelligent ranking that considers both compatibility and urgency
- Created a system that shows "other recipients" when no direct matches exist, enabling referrals

### 🔒 **Security & Privacy**
- Implemented secure authentication with Firebase
- Added proper data validation and sanitization
- Ensured user data is stored securely in Firestore with appropriate access controls

### 📊 **Comprehensive User Profiles**
- Built dynamic forms that adapt to user roles
- Implemented profile completion tracking with helpful prompts
- Created photo gallery functionality for recipients to share their stories

### 🤖 **AI-Powered Features**
- Integrated AI guidance system with fallback mechanisms
- Created personalized recommendations based on user profiles
- Made the system flexible to work with different AI providers

### 🚀 **Performance & UX**
- Optimized image loading and storage
- Implemented loading states and error handling throughout
- Created smooth transitions and animations for better user experience

### 📧 **Communication Features**
- Added direct email functionality with pre-filled professional messages
- Implemented contact information display with privacy considerations

### 🎯 **User Onboarding**
- Created first-time user experience with profile completion prompts
- Built helpful guidance sections for new users
- Implemented success stories to inspire donors

---

## What we learned

### Technical Learnings:

1. **Firebase Integration**
   - Learned to properly configure Firebase services (Auth, Firestore, Storage)
   - Understood security rules and best practices for data access
   - Gained experience with real-time database operations

2. **React Best Practices**
   - Mastered React hooks and functional components
   - Learned to manage complex state without external state management libraries
   - Understood component composition and reusability

3. **TypeScript**
   - Gained deeper understanding of type safety and interfaces
   - Learned to create flexible type definitions for dynamic data
   - Understood the importance of proper typing for maintainability

4. **Material-UI**
   - Learned to customize MUI components extensively
   - Understood theming and styling with `sx` prop
   - Gained experience with responsive design patterns

5. **Algorithm Design**
   - Developed skills in creating matching algorithms
   - Learned to balance accuracy with performance
   - Understood the importance of clear, maintainable algorithm code

### Domain Knowledge:

1. **Organ Donation Process**
   - Learned about blood type compatibility rules
   - Understood the importance of organ matching
   - Gained insight into the emotional aspects of organ donation

2. **User Experience**
   - Learned to balance information density with usability
   - Understood the importance of empathy in healthcare applications
   - Gained appreciation for transparency in medical contexts

3. **Data Privacy**
   - Learned about handling sensitive medical information
   - Understood the importance of user consent and data protection
   - Gained insight into HIPAA considerations (for future compliance)

---

## What's next for Love, Organ

### Short-term Goals:

1. **Enhanced Matching Algorithm**
   - Add tissue typing (HLA) compatibility scoring
   - Include geographic proximity in matching
   - Consider medical urgency more granularly

2. **Communication Features**
   - In-app messaging system (beyond email)
   - Notification system for new matches
   - Real-time chat functionality

3. **Medical Integration**
   - Integration with medical records systems (with proper authorization)
   - Automated health screening questionnaires
   - Medical professional verification system

4. **Analytics & Insights**
   - Dashboard analytics for platform administrators
   - Matching success rate tracking
   - User engagement metrics

### Medium-term Goals:

1. **Mobile Applications**
   - Native iOS and Android apps
   - Push notifications
   - Offline functionality

2. **Advanced AI Features**
   - Predictive matching suggestions
   - Personalized health recommendations
   - Automated follow-up reminders

3. **Community Features**
   - Support groups and forums
   - Success story submissions from users
   - Peer support matching

4. **Educational Resources**
   - Comprehensive organ donation guides
   - Video tutorials and webinars
   - FAQ and help center

### Long-term Vision:

1. **Global Expansion**
   - Multi-language support
   - International organ donation regulations compliance
   - Cross-border matching capabilities

2. **Partnerships**
   - Integration with hospitals and transplant centers
   - Collaboration with organ donation organizations
   - Medical professional network

3. **Research & Development**
   - Contribute to organ donation research
   - Data insights for improving donation rates
   - Collaboration with medical institutions

4. **Regulatory Compliance**
   - HIPAA compliance for US users
   - GDPR compliance for European users
   - Medical device regulations where applicable

5. **Advanced Features**
   - Virtual reality experiences for donor education
   - Blockchain for transparent organ tracking
   - Machine learning for improved matching accuracy

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Firebase project with Authentication, Firestore, and Storage enabled

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd love-organ
```

2. Install dependencies
```bash
npm install
```

3. Set up Firebase
   - Create a Firebase project
   - Enable Authentication, Firestore, and Storage
   - Copy your Firebase config to `src/firebase.ts`

4. Configure environment variables (optional)
   - Create a `.env` file
   - Add `VITE_AI_API_KEY` and `VITE_AI_API_ENDPOINT` if using AI features

5. Run the development server
```bash
npm run dev
```

6. Build for production
```bash
npm run build
```

---

## Contributing

We welcome contributions! Please see our contributing guidelines for more details.

---

## License

This project is licensed under the MIT License.

---

## Contact

For questions, suggestions, or support, please reach out through our platform or create an issue in the repository.

---

**Made with ❤️ for organ donors and recipients everywhere**
