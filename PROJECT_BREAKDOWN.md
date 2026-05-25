# Blog Platform - Complete Project Breakdown

**Project Name:** Devtiro Blog Platform  
**Built:** December 2024  
**Tech Stack:** Java Spring Boot + React TypeScript + PostgreSQL

---

## 📋 Table of Contents
1. [PART 1: Backend Core Architecture](#part-1-backend-core-architecture)
2. [PART 2: Frontend Architecture & UI Layer](#part-2-frontend-architecture--ui-layer)
3. [PART 3: Authentication & Security System](#part-3-authentication--security-system)
4. [PART 4: Data Models & Database Schema](#part-4-data-models--database-schema)

---

# PART 1: BACKEND CORE ARCHITECTURE

## Overview
The backend is built with **Spring Boot 3.5.0** using **Java 25** and follows a **layered architecture pattern** with clear separation of concerns.

### Technology Stack
```
Spring Boot 3.5.0
Java 25
Spring Data JPA (ORM)
Spring Security 6.x
PostgreSQL + H2 (Testing)
MapStruct 1.6.3 (Entity-DTO Mapping)
Lombok 1.18.40 (Boilerplate Reduction)
JWT (JSON Web Tokens) for Authentication
Maven (Build Tool)
```

## Architecture Layers

### 1.1 **Controller Layer** (`controllers/`)
**Purpose:** Handles HTTP requests and responses; Entry point for all API calls

**Key Controllers:**
- **AuthController** - Manages user login/registration/logout
- **PostController** - CRUD operations for blog posts
- **CategoryController** - Manages post categories
- **TagController** - Manages post tags
- **ErrorController** - Global error handling

**How it Works:**
```
HTTP Request 
    ↓
@RestController → @RequestMapping("/api/...")
    ↓
@GetMapping, @PostMapping, @PutMapping, @DeleteMapping
    ↓
Service Layer (Business Logic)
    ↓
HTTP Response (JSON)
```

**Example Flow:**
```
GET /api/posts → PostController.getAllPosts()
  → PostService.getAllPosts()
    → PostRepository.findAll()
      → Database Query
```

---

### 1.2 **Service Layer** (`services/`)
**Purpose:** Contains business logic and orchestrates between controllers and repositories

**Key Responsibilities:**
- Data validation
- Business rule enforcement
- Transaction management
- Complex operations combining multiple entities
- Service-to-service communication

**Structure:**
```
com.devtiro.blog.services/
├── PostService
├── AuthService
├── CategoryService
├── TagService
└── impl/ (Implementation classes)
```

**Design Pattern Used:** Service Interface + Implementation
```java
public interface PostService {
    Post createPost(CreatePostRequest request);
    Post updatePost(Long id, UpdatePostRequest request);
    List<Post> getAllPosts();
    Post getPostById(Long id);
    void deletePost(Long id);
}

public class PostServiceImpl implements PostService {
    // Implementation details
}
```

---

### 1.3 **Repository Layer** (`repositories/`)
**Purpose:** Data access layer; handles all database operations

**Technology:** Spring Data JPA
```java
public interface PostRepository extends JpaRepository<Post, Long> {
    // Custom query methods can be added
    List<Post> findByStatus(PostStatus status);
    List<Post> findByCategory(Category category);
}
```

**Responsibilities:**
- CRUD operations (Create, Read, Update, Delete)
- Custom database queries
- Query optimization
- Transaction handling

---

### 1.4 **Domain/Entity Layer** (`domain/` & `entities/`)
**Purpose:** Represents data models and DTOs (Data Transfer Objects)

**Files:**
- **`domain/`** - Request/Response DTOs
  - `CreatePostRequest` - Data for creating posts
  - `UpdatePostRequest` - Data for updating posts
  - `PostStatus` - Enum for post status (DRAFT, PUBLISHED, etc.)

- **`entities/`** - JPA Entity classes
  - `Post` - Blog post entity
  - `User` - User entity
  - `Category` - Post category
  - `Tag` - Post tag
  - Relationships defined with `@OneToMany`, `@ManyToOne`, etc.

**Example Entity Structure:**
```java
@Entity
@Table(name = "posts")
public class Post {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String title;
    private String content;
    
    @Enumerated(EnumType.STRING)
    private PostStatus status;
    
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User author;
    
    @ManyToMany
    @JoinTable(name = "post_category")
    private Set<Category> categories;
}
```

---

### 1.5 **Mapper Layer** (`mappers/`)
**Purpose:** Converts between entities and DTOs using MapStruct

**Why DTOs?**
- Security (don't expose all entity fields)
- API versioning (decouple API from database)
- Validation at API level
- Clean separation of concerns

**How MapStruct Works:**
```java
@Mapper(componentModel = "spring")
public interface PostMapper {
    // Auto-generates implementation at compile time
    PostResponse toResponse(Post post);
    Post toEntity(CreatePostRequest request);
}
```

**PostMapperImpl.java** (Generated):
- Automatically created during Maven build
- Located in `target/generated-sources/annotations/`
- Contains actual mapping logic

---

### 1.6 **Configuration Layer** (`config/`)
**Purpose:** Application setup and initialization

**Key Configurations:**
- **SecurityConfig** - Spring Security configuration
  - Password encoding
  - JWT token validation
  - CORS setup
  - HTTP security rules

- **DataInitializer** - Sample data loading
  - Initializes database with test data on startup
  - Creates default users, categories, tags

**Example:**
```java
@Configuration
public class SecurityConfig {
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) {
        // Configure which endpoints are public/protected
        // Setup JWT authentication filter
        return http.build();
    }
}
```

---

### 1.7 **Security Package** (`security/`)
**Purpose:** Custom security components for JWT handling

**Components:**
- **JwtTokenProvider** - Token generation and validation
- **JwtAuthenticationFilter** - Extracts JWT from requests
- **UserDetailsService** - Loads user info from database
- **PasswordEncoder** - Bcrypt password hashing

**JWT Flow:**
```
1. User logs in with credentials
2. AuthService validates credentials
3. JwtTokenProvider generates JWT token
4. Client stores token
5. Client sends token in Authorization header: "Bearer <token>"
6. JwtAuthenticationFilter validates token
7. User authenticated, request processed
```

---

### 1.8 **Database Connection**
**Properties File:** `src/main/resources/application.properties`

**Database Options:**
- **Production:** PostgreSQL (configured via environment variables)
- **Testing:** H2 (in-memory database)

**Connection Details:**
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/blog_db
spring.datasource.username=postgres
spring.datasource.password=password
spring.jpa.hibernate.ddl-auto=update
```

---

## API Endpoints Overview

### Authentication
```
POST   /api/auth/login       - Login user
POST   /api/auth/register    - Register new user
POST   /api/auth/logout      - Logout user
```

### Posts
```
GET    /api/posts            - Get all posts
GET    /api/posts/{id}       - Get specific post
POST   /api/posts            - Create post (protected)
PUT    /api/posts/{id}       - Update post (protected)
DELETE /api/posts/{id}       - Delete post (protected)
```

### Categories
```
GET    /api/categories       - Get all categories
POST   /api/categories       - Create category
PUT    /api/categories/{id}  - Update category
DELETE /api/categories/{id}  - Delete category
```

### Tags
```
GET    /api/tags             - Get all tags
POST   /api/tags             - Create tag
PUT    /api/tags/{id}        - Update tag
DELETE /api/tags/{id}        - Delete tag
```

---

## Build & Deployment

### Maven Build Process
```bash
mvnw clean install
```

**What Happens:**
1. Cleans previous build artifacts
2. Compiles Java source code (Java 25)
3. Runs MapStruct annotation processor → generates PostMapperImpl
4. Runs unit tests
5. Packages into JAR file
6. Creates Docker image (if configured)

### Running the Application
```bash
mvnw spring-boot:run
```

**Server starts on:** `http://localhost:8080`

---

## Key Spring Boot Annotations Used

| Annotation | Purpose |
|-----------|---------|
| `@SpringBootApplication` | Main application class |
| `@RestController` | REST endpoint handler |
| `@Service` | Business logic component |
| `@Repository` | Data access component |
| `@Configuration` | Configuration class |
| `@Bean` | Dependency injection definition |
| `@Autowired` | Constructor/field injection |
| `@Entity` | JPA entity mapping |
| `@Table` | Database table name |
| `@Id` | Primary key |
| `@ManyToOne` / `@OneToMany` | Relationships |
| `@Transactional` | Transaction management |

---

---

# PART 2: FRONTEND ARCHITECTURE & UI LAYER

## Overview
The frontend is built with **React 18** + **TypeScript** + **Vite** + **Tailwind CSS**, providing a modern, responsive user interface for the blog platform.

### Technology Stack
```
React 18.3.1 (UI Library)
TypeScript (Type Safety)
Vite (Build Tool & Dev Server)
React Router 7.0 (Routing)
Tailwind CSS (Styling)
NextUI 2.4.8 (Component Library)
Framer Motion 11.11 (Animations)
Tiptap 2.10 (Rich Text Editor)
Axios 1.7 (HTTP Client)
Lucide React (Icons)
DOMPurify 3.2 (XSS Protection)
```

## Project Structure

```
frontend/
├── src/
│   ├── main.tsx              # Entry point
│   ├── App.tsx               # Root component & routing
│   ├── App.css               # Global styles
│   ├── index.css             # Base CSS & Tailwind
│   ├── vite-env.d.ts         # TypeScript definitions
│   ├── components/           # Reusable components
│   ├── pages/                # Page components
│   ├── services/             # API & utility services
│   └── assets/               # Images & static files
├── public/                   # Static files
├── vite.config.ts            # Vite configuration
├── tailwind.config.js        # Tailwind customization
├── postcss.config.js         # PostCSS plugins
├── tsconfig.json             # TypeScript config
└── package.json              # Dependencies
```

---

## 2.1 Core Components (`components/`)

### **AuthContext.tsx**
**Purpose:** Global authentication state management

**Responsibilities:**
- Store JWT token in localStorage
- Manage user login/logout
- Provide authentication state to entire app
- Handle API calls for authentication

**How It Works:**
```typescript
// Context provides:
- user: Current logged-in user data
- isAuthenticated: Boolean flag
- login(email, password): Login function
- logout(): Logout function
- token: JWT token from server
```

**Usage in Components:**
```typescript
const { isAuthenticated, user, logout } = useAuth();
```

---

### **NavBar.tsx**
**Purpose:** Navigation component displayed on every page

**Features:**
- Logo/brand name
- Navigation links (Home, Categories, Tags, Drafts)
- User profile dropdown (if authenticated)
- Login/Logout buttons
- Responsive mobile menu
- NextUI Dropdown component

**Props:**
```typescript
interface NavBarProps {
  isAuthenticated: boolean;
  userProfile?: { name: string; avatar?: string };
  onLogout: () => void;
}
```

---

### **PostForm.tsx**
**Purpose:** Reusable form for creating and editing blog posts

**Features:**
- Rich text editor (Tiptap)
- Category selection (NextUI Dropdown) **[Has selection bug]**
- Tag input
- Character count display
- Post status selection (Draft/Published)
- Form validation

**Form Fields:**
```
- Title (required)
- Content (Tiptap editor)
- Categories (multi-select)
- Tags (array input)
- Status (Draft/Published)
```

**State Management:**
```typescript
const [title, setTitle] = useState("");
const [content, setContent] = useState("");
const [selectedCategories, setSelectedCategories] = useState([]);
const [tags, setTags] = useState([]);
const [status, setStatus] = useState("DRAFT");
```

**Note:** The category dropdown has a known issue with uncontrolled dropdown behavior.

---

### **PostList.tsx**
**Purpose:** Display list of blog posts with filtering

**Features:**
- Display posts as cards
- Search/filter functionality
- Pagination (if needed)
- Link to individual post
- Show metadata (author, date, category, tags)

**Props:**
```typescript
interface PostListProps {
  posts: Post[];
  isLoading?: boolean;
  onPostClick: (postId: number) => void;
}
```

---

## 2.2 Page Components (`pages/`)

### **HomePage.tsx**
- Displays featured/recent posts
- Shows post list
- Implements search functionality
- Landing page of application

### **LoginPage.tsx**
- Email/password input fields
- Form validation
- API call to AuthController
- Redirect on successful login

### **EditPostPage.tsx**
- Contains PostForm component
- New post creation mode
- Edit existing post mode
- Handles form submission to backend

### **PostPage.tsx**
- Display full blog post content
- Show post metadata
- Comments section (if implemented)
- Edit/Delete buttons (if post author)
- Related posts suggestions

### **CategoriesPage.tsx**
- List all categories
- Filter posts by category
- Show category statistics

### **TagsPage.tsx**
- List all tags
- Filter posts by tag
- Tag cloud visualization

### **DraftsPage.tsx**
- Shows user's draft posts (protected)
- Quick edit functionality
- Publish draft button

---

## 2.3 Services (`services/`)

### **apiService.ts**
**Purpose:** Centralized HTTP client for all API calls

**Functions:**
```typescript
// Authentication
login(email: string, password: string): Promise<AuthResponse>
logout(): void

// Posts
getPosts(): Promise<Post[]>
getPost(id: number): Promise<Post>
createPost(data: CreatePostRequest): Promise<Post>
updatePost(id: number, data: UpdatePostRequest): Promise<Post>
deletePost(id: number): Promise<void>

// Categories
getCategories(): Promise<Category[]>
createCategory(data: CategoryRequest): Promise<Category>

// Tags
getTags(): Promise<Tag[]>
createTag(data: TagRequest): Promise<Tag>
```

**Implementation:**
```typescript
import axios, { AxiosInstance } from 'axios';

const api: AxiosInstance = axios.create({
  baseURL: 'http://localhost:8080/api'
});

// Add JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const apiService = {
  post: (url: string, data?: any) => api.post(url, data),
  get: (url: string) => api.get(url),
  // ... other methods
};
```

---

## 2.4 Styling Architecture

### **Global Styles** (`App.css`, `index.css`)
- Base CSS reset
- Tailwind directives
- Custom CSS variables
- Dark mode configuration
- Typography scales

### **Tailwind CSS** (`tailwind.config.js`)
**Key Customizations:**
```javascript
module.exports = {
  theme: {
    extend: {
      colors: { /* custom colors */ },
      spacing: { /* custom spacing */ },
      borderRadius: { /* rounded-2xl for cards */ },
      shadows: { /* custom shadows */ }
    }
  },
  darkMode: 'class',
  plugins: []
};
```

### **Component Styling**
- **Tailwind utilities:** Primary styling method
- **NextUI components:** Pre-styled components for consistency
- **Framer Motion:** Animation library for micro-interactions
- **PostCSS:** CSS transformation and autoprefixing

---

## 2.5 Routing Structure

### **App.tsx - Route Configuration**
```typescript
<BrowserRouter>
  <NavBar />
  <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/posts/new" element={<ProtectedRoute><EditPostPage /></ProtectedRoute>} />
    <Route path="/posts/:id" element={<PostPage />} />
    <Route path="/posts/:id/edit" element={<ProtectedRoute><EditPostPage /></ProtectedRoute>} />
    <Route path="/categories" element={<CategoriesPage />} />
    <Route path="/tags" element={<TagsPage />} />
    <Route path="/drafts" element={<ProtectedRoute><DraftsPage /></ProtectedRoute>} />
  </Routes>
</BrowserRouter>
```

### **Protected Routes**
```typescript
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" />;
  return children;
};
```

---

## 2.6 Build & Development

### **Vite Configuration** (`vite.config.ts`)
- HMR (Hot Module Replacement) for instant updates
- Code splitting for optimal performance
- Environment variable handling

### **Development Server**
```bash
npm run dev
```
**Runs on:** `http://localhost:5173`

### **Build for Production**
```bash
npm run build
```
**Creates:** `dist/` folder with optimized files

### **Linting**
```bash
npm run lint
```
**Checks:** Code quality with ESLint

---

## 2.7 Key Dependencies Explained

| Package | Purpose |
|---------|---------|
| `react` | UI library core |
| `react-router-dom` | Client-side routing |
| `axios` | HTTP requests |
| `tailwindcss` | CSS utility framework |
| `@nextui-org/react` | Pre-built UI components |
| `@tiptap/react` | Rich text editor |
| `framer-motion` | Animations |
| `dompurify` | XSS attack prevention |
| `typescript` | Type safety |
| `vite` | Fast build tool |

---

## 2.8 Data Flow Example: Create Post

```
User fills PostForm → Submit Button
  ↓
EditPostPage.handleSubmit()
  ↓
apiService.createPost(formData)
  ↓
axios.post('/api/posts', data, { headers: { Authorization: 'Bearer <token>' } })
  ↓
Backend: AuthController validates JWT
  ↓
Backend: PostController.createPost()
  ↓
Backend: PostService saves to database
  ↓
Response with created Post object
  ↓
Frontend: Redirect to PostPage with new post ID
  ↓
Display created post
```

---

---

# PART 3: AUTHENTICATION & SECURITY SYSTEM

## Overview
The application implements **JWT (JSON Web Token) based authentication** with Spring Security, providing stateless, scalable authentication across distributed systems.

---

## 3.1 Authentication Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    AUTHENTICATION FLOW                          │
└─────────────────────────────────────────────────────────────────┘

1️⃣ LOGIN REQUEST (No Token Yet)
   User submits credentials (email, password)
        ↓
   POST /api/auth/login
   Body: { "email": "user@example.com", "password": "pass123" }

2️⃣ SERVER VALIDATION
   AuthController receives request
        ↓
   AuthService validates credentials
        ↓
   Check user exists in database
        ↓
   Compare password hash using BCrypt
   (Password stored as: $2a$10$... bcrypt hash)

3️⃣ TOKEN GENERATION (If Valid)
   JwtTokenProvider generates JWT token
        ↓
   Token structure:
   {
     "header": { "alg": "HS256", "typ": "JWT" },
     "payload": {
       "sub": "user@example.com",
       "userId": 123,
       "roles": ["USER"],
       "iat": 1234567890,
       "exp": 1234571490  // 1 hour expiry
     },
     "signature": "HMACSHA256(header.payload, secret_key)"
   }

4️⃣ RESPONSE TO CLIENT
   Return: { "token": "eyJhbGc...", "user": { "id": 123, ... } }
        ↓
   Frontend stores token in localStorage
   localStorage.setItem('token', 'eyJhbGc...')

5️⃣ SUBSEQUENT REQUESTS (Token Included)
   Client makes request with token
        ↓
   GET /api/posts
   Headers: { "Authorization": "Bearer eyJhbGc..." }

6️⃣ SERVER VALIDATES TOKEN
   JwtAuthenticationFilter extracts token
        ↓
   Parse JWT and verify signature
        ↓
   Check token not expired
        ↓
   Load user from database
        ↓
   Set SecurityContext with authenticated user

7️⃣ PROCESS REQUEST
   Access user info from SecurityContext
        ↓
   Execute protected endpoint
        ↓
   Return response

8️⃣ LOGOUT
   User clicks logout
        ↓
   Frontend deletes token from localStorage
        ↓
   POST /api/auth/logout
   (Token becomes invalid on server side if logout endpoint tracks it)
```

---

## 3.2 JWT Token Structure

### Token Format: `header.payload.signature`

### **Header**
```json
{
  "alg": "HS256",      // Algorithm (HMAC SHA-256)
  "typ": "JWT"         // Type
}
// Encoded: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
```

### **Payload (Claims)**
```json
{
  "sub": "user@example.com",      // Subject (user identifier)
  "userId": 123,                  // Custom claim: user ID
  "email": "user@example.com",    // User email
  "roles": ["ROLE_USER"],         // User roles
  "iat": 1704067200,              // Issued at (timestamp)
  "exp": 1704070800               // Expiration (timestamp)
}
// Encoded: eyJzdWIiOiJ1c2VyQGV4YW1wbGUuY29tIiwibmFtZSI6I...
```

### **Signature**
```
HMACSHA256(
  base64UrlEncode(header) + "." + base64UrlEncode(payload),
  secret_key
)
// Result: signature = hash(header.payload, server_secret)
```

### **Full Token Example**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.
eyJzdWIiOiJ1c2VyQGV4YW1wbGUuY29tIiwiaWF0IjoxNjA0MDY3MjAwLCJleHAiOjE2MDQwNzA4MDB9.
dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXY
```

**Token Verification Process:**
```
Signature verification = HMACSHA256(
  base64UrlEncode(header) + "." + base64UrlEncode(payload),
  secret_key
) === signature_in_token

If EQUAL → Token is authentic and unmodified
If NOT EQUAL → Token is invalid/tampered
```

---

## 3.3 Security Implementation Details

### **Package: `com.devtiro.blog.security`**

#### **JwtTokenProvider**
```java
public class JwtTokenProvider {
  private final String JWT_SECRET = "your-secret-key";
  private final int JWT_EXPIRATION = 3600000; // 1 hour in milliseconds
  
  // Generate token after successful login
  public String generateToken(Authentication auth) {
    Date now = new Date();
    Date expiryDate = new Date(now.getTime() + JWT_EXPIRATION);
    
    return Jwts.builder()
      .setSubject(auth.getName())           // username/email
      .setIssuedAt(now)
      .setExpiration(expiryDate)
      .claim("userId", getUserId(auth))    // custom claim
      .signWith(SignatureAlgorithm.HS256, JWT_SECRET)
      .compact();
  }
  
  // Validate token and extract claims
  public boolean validateToken(String token) {
    try {
      Jwts.parser().setSigningKey(JWT_SECRET).parseClaimsJws(token);
      return true;
    } catch (JwtException | IllegalArgumentException e) {
      return false;
    }
  }
}
```

#### **JwtAuthenticationFilter**
```java
public class JwtAuthenticationFilter extends OncePerRequestFilter {
  
  protected void doFilterInternal(HttpServletRequest request, 
                                  HttpServletResponse response,
                                  FilterChain filterChain) {
    // 1. Extract JWT from "Authorization: Bearer <token>" header
    String jwt = getJwtFromRequest(request);
    
    // 2. Validate token
    if (jwt != null && jwtProvider.validateToken(jwt)) {
      // 3. Get user info from token
      String username = jwtProvider.getUsernameFromJWT(jwt);
      
      // 4. Load user details from database
      UserDetails userDetails = userService.loadUserByUsername(username);
      
      // 5. Create authentication object
      Authentication auth = new UsernamePasswordAuthenticationToken(
        userDetails, null, userDetails.getAuthorities()
      );
      
      // 6. Set in SecurityContext (available to controller)
      SecurityContextHolder.getContext().setAuthentication(auth);
    }
    
    filterChain.doFilter(request, response);
  }
}
```

---

### **Password Security: BCrypt Hashing**

**Why BCrypt?**
- One-way hash (cannot reverse to get original password)
- Uses salt (random value) to prevent rainbow tables
- Computationally expensive (requires significant CPU time)

**Storage Example:**
```
Raw Password: "MyPassword123"
    ↓
BCrypt Hash: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36slWg1m
    ↓
Stored in Database
```

**Verification Flow:**
```
1. User enters: "MyPassword123"
2. Hash the entered password with the stored salt
3. Compare new hash with stored hash
4. If they match → Password is correct
5. If they don't match → Password is incorrect
```

---

## 3.4 Security Configuration

### **SecurityConfig.java**
```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
  
  @Bean
  public SecurityFilterChain filterChain(HttpSecurity http) {
    http
      // CORS configuration for frontend requests
      .cors()
        .and()
      
      // Disable CSRF for REST API (stateless authentication)
      .csrf().disable()
      
      // Define authorization rules
      .authorizeRequests()
        .antMatchers("/api/auth/**").permitAll()        // Public
        .antMatchers("/api/posts", "/api/categories").permitAll() // Public
        .antMatchers("/api/posts/**", "/api/categories/**").authenticated() // Protected
        .anyRequest().authenticated()
        .and()
      
      // Add JWT filter
      .addFilterBefore(jwtAuthenticationFilter(), 
                       UsernamePasswordAuthenticationFilter.class)
      
      // Session management (stateless for JWT)
      .sessionManagement()
        .sessionCreationPolicy(SessionCreationPolicy.STATELESS);
    
    return http.build();
  }
  
  @Bean
  public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
  }
}
```

---

## 3.5 Protected Endpoints

### **Backend Protection (Java Spring Security)**

```java
@RestController
@RequestMapping("/api/posts")
public class PostController {
  
  // Public endpoint - anyone can view
  @GetMapping
  public List<PostResponse> getAllPosts() { ... }
  
  // Protected endpoint - must be authenticated
  @PostMapping
  @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
  public PostResponse createPost(@RequestBody CreatePostRequest request) {
    // Security context available
    User currentUser = getCurrentUser();
    // Create post for this user
  }
  
  // Protected - only post author or admin can edit
  @PutMapping("/{id}")
  @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
  public PostResponse updatePost(@PathVariable Long id, 
                                  @RequestBody UpdatePostRequest request) {
    Post post = postService.getPost(id);
    User currentUser = getCurrentUser();
    
    if (!post.getAuthor().equals(currentUser) && 
        !currentUser.hasRole("ADMIN")) {
      throw new UnauthorizedException("Cannot edit this post");
    }
    // Update post
  }
}
```

### **Frontend Protection (React)**

```typescript
// ProtectedRoute component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

// Usage
<Route 
  path="/posts/new" 
  element={<ProtectedRoute><EditPostPage /></ProtectedRoute>} 
/>
```

---

## 3.6 Token Refresh Strategy

### **Current Implementation (Stateless)**
- Token expires after 1 hour
- User must log in again

### **Optional: Refresh Token Strategy**
```
1. Server issues two tokens:
   - Access Token (short-lived, 15 min)
   - Refresh Token (long-lived, 7 days)

2. Store both on client

3. When access token expires:
   - Send refresh token to /api/auth/refresh
   - Get new access token
   - Continue without re-login

4. If refresh token expires:
   - Force user to login again
```

---

## 3.7 Common Security Threats & Mitigation

| Threat | How It's Mitigated |
|--------|-------------------|
| **Brute Force Attack** | Rate limiting, account lockout after failed attempts |
| **Password Exposure** | BCrypt hashing, HTTPS only |
| **Token Theft** | JWT signature verification, httpOnly cookies option |
| **XSS (Cross-Site Scripting)** | DOMPurify sanitization in frontend |
| **CSRF** | Disabled for stateless REST API |
| **Man-in-the-Middle** | Use HTTPS (TLS encryption) |
| **JWT Tampering** | Server validates signature with secret key |
| **SQL Injection** | JPA prepared statements (automatic) |

---

## 3.8 Login/Logout Sequence

### **Login Sequence**
```java
// Step 1: User submits credentials
@PostMapping("/login")
public ResponseEntity<?> login(@RequestBody LoginRequest request) {
  
  // Step 2: Authenticate with Spring Security
  Authentication auth = authenticationManager.authenticate(
    new UsernamePasswordAuthenticationToken(
      request.getEmail(),
      request.getPassword()
    )
  );
  
  // Step 3: Generate JWT token
  String token = jwtProvider.generateToken(auth);
  
  // Step 4: Return token to frontend
  return ResponseEntity.ok(new AuthResponse(token, user));
}
```

### **Logout Sequence**
```typescript
// Frontend
const logout = () => {
  localStorage.removeItem('token');        // Remove token
  localStorage.removeItem('user');         // Remove user data
  setIsAuthenticated(false);                // Update state
  navigate('/login');                       // Redirect
};

// Backend (optional)
@PostMapping("/logout")
public ResponseEntity<?> logout(@AuthenticationPrincipal User user) {
  // Optional: Add token to blacklist in Redis
  // Optional: Log logout event
  return ResponseEntity.ok("Logged out successfully");
}
```

---

---

# PART 4: DATA MODELS & DATABASE SCHEMA

## Overview
The database uses **PostgreSQL** for production with relationships between entities managing blog content, user authentication, and metadata organization.

---

## 4.1 Entity Relationship Diagram (ERD)

```
┌──────────────────────────────────────────────────────────────────┐
│                      DATABASE SCHEMA                             │
└──────────────────────────────────────────────────────────────────┘

                           ┌─────────────┐
                           │    users    │
                           ├─────────────┤
                           │ id (PK)     │
                           │ email       │
                           │ password    │
                           │ name        │
                           │ created_at  │
                           │ updated_at  │
                           └──────┬──────┘
                                  │
                  ┌───────────────┼───────────────┐
                  │ (1:N)         │ (1:N)         │
                  ↓               ↓               ↓
            ┌──────────┐   ┌──────────┐   ┌──────────────┐
            │  posts   │   │ comments │   │   bookmarks  │
            ├──────────┤   ├──────────┤   ├──────────────┤
            │ id (PK)  │   │ id (PK)  │   │ id (PK)      │
            │ title    │   │ content  │   │ user_id(FK)  │
            │ content  │   │ post_id  │   │ post_id(FK)  │
            │ author_id│   │ author_id│   │ created_at   │
            │ status   │   │ created  │   └──────────────┘
            │ created  │   │ updated  │
            │ updated  │   └──────────┘
            └────┬─────┘
                 │
        ┌────────┼────────┐
        │ (M:N)  │ (M:N)  │
        ↓        ↓        ↓
    ┌─────────────────────────┐
    │  post_category (join)   │
    ├─────────────────────────┤
    │ post_id (FK)            │
    │ category_id (FK)        │
    └─────────────────────────┘
        ↑        ↑
        │        │
        │        └─────────────┐
    ┌───┴───┐            ┌─────────────┐
    │ posts │            │ categories  │
    └───────┘            ├─────────────┤
                         │ id (PK)     │
                         │ name        │
                         │ slug        │
                         │ description │
                         │ created_at  │
                         └─────────────┘

    ┌─────────┐
    │  tags   │ (Similar M:N with posts)
    ├─────────┤
    │ id (PK) │
    │ name    │
    │ slug    │
    └─────────┘
```

---

## 4.2 Detailed Entity Definitions

### **1. User Entity**

**Database Table:** `users`

```java
@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {
  
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  
  @Column(nullable = false, unique = true)
  private String email;
  
  @Column(nullable = false)
  private String password;      // BCrypt hashed
  
  @Column(nullable = false)
  private String name;
  
  @Column(name = "profile_picture_url")
  private String profilePictureUrl;
  
  @Column(name = "bio")
  private String bio;
  
  // One user can write many posts
  @OneToMany(mappedBy = "author", cascade = CascadeType.ALL)
  private Set<Post> posts = new HashSet<>();
  
  // One user can make many comments
  @OneToMany(mappedBy = "author", cascade = CascadeType.ALL)
  private Set<Comment> comments = new HashSet<>();
  
  // Timestamps
  @CreationTimestamp
  private LocalDateTime createdAt;
  
  @UpdateTimestamp
  private LocalDateTime updatedAt;
}
```

**SQL DDL:**
```sql
CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  profile_picture_url VARCHAR(500),
  bio TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
```

---

### **2. Post Entity**

**Database Table:** `posts`

```java
@Entity
@Table(name = "posts")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Post {
  
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  
  @Column(nullable = false)
  private String title;
  
  @Lob  // Large text field
  @Column(nullable = false)
  private String content;
  
  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  private PostStatus status;  // DRAFT, PUBLISHED, ARCHIVED
  
  @Column(name = "featured_image_url")
  private String featuredImageUrl;
  
  @Column(name = "excerpt")
  private String excerpt;
  
  // Many posts written by one user
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "author_id", nullable = false)
  private User author;
  
  // Many posts in many categories
  @ManyToMany
  @JoinTable(
    name = "post_category",
    joinColumns = @JoinColumn(name = "post_id"),
    inverseJoinColumns = @JoinColumn(name = "category_id")
  )
  private Set<Category> categories = new HashSet<>();
  
  // Many posts have many tags
  @ManyToMany
  @JoinTable(
    name = "post_tag",
    joinColumns = @JoinColumn(name = "post_id"),
    inverseJoinColumns = @JoinColumn(name = "tag_id")
  )
  private Set<Tag> tags = new HashSet<>();
  
  // One post can have many comments
  @OneToMany(mappedBy = "post", cascade = CascadeType.ALL)
  private Set<Comment> comments = new HashSet<>();
  
  @CreationTimestamp
  private LocalDateTime createdAt;
  
  @UpdateTimestamp
  private LocalDateTime updatedAt;
  
  @Column(name = "published_at")
  private LocalDateTime publishedAt;
}
```

**PostStatus Enum:**
```java
public enum PostStatus {
  DRAFT("draft", "Work in progress"),
  PUBLISHED("published", "Visible to all"),
  ARCHIVED("archived", "Hidden from main feed");
}
```

**SQL DDL:**
```sql
CREATE TABLE posts (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  content TEXT NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'DRAFT',
  featured_image_url VARCHAR(500),
  excerpt VARCHAR(1000),
  author_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  published_at TIMESTAMP
);

CREATE INDEX idx_posts_author ON posts(author_id);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_created ON posts(created_at DESC);
```

---

### **3. Category Entity**

**Database Table:** `categories`

```java
@Entity
@Table(name = "categories")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Category {
  
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  
  @Column(nullable = false, unique = true)
  private String name;
  
  @Column(nullable = false, unique = true)
  private String slug;  // URL-friendly: "java-programming"
  
  private String description;
  
  // Many categories contain many posts (inverse side)
  @ManyToMany(mappedBy = "categories")
  private Set<Post> posts = new HashSet<>();
  
  @CreationTimestamp
  private LocalDateTime createdAt;
  
  @UpdateTimestamp
  private LocalDateTime updatedAt;
}
```

**SQL DDL:**
```sql
CREATE TABLE categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_categories_slug ON categories(slug);
```

---

### **4. Tag Entity**

**Database Table:** `tags`

```java
@Entity
@Table(name = "tags")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Tag {
  
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  
  @Column(nullable = false, unique = true)
  private String name;
  
  @Column(nullable = false, unique = true)
  private String slug;
  
  private String color;  // For tag display
  
  @ManyToMany(mappedBy = "tags")
  private Set<Post> posts = new HashSet<>();
  
  @CreationTimestamp
  private LocalDateTime createdAt;
  
  @UpdateTimestamp
  private LocalDateTime updatedAt;
}
```

**SQL DDL:**
```sql
CREATE TABLE tags (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  slug VARCHAR(50) NOT NULL UNIQUE,
  color VARCHAR(7),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### **5. Join Tables (M:N Relationships)**

**post_category Table:**
```sql
CREATE TABLE post_category (
  post_id BIGINT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  category_id BIGINT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, category_id)
);

CREATE INDEX idx_post_category_post ON post_category(post_id);
CREATE INDEX idx_post_category_category ON post_category(category_id);
```

**post_tag Table:**
```sql
CREATE TABLE post_tag (
  post_id BIGINT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  tag_id BIGINT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);
```

---

### **6. Comment Entity (Optional)**

**Database Table:** `comments`

```java
@Entity
@Table(name = "comments")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Comment {
  
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  
  @Lob
  @Column(nullable = false)
  private String content;
  
  // Many comments on one post
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "post_id", nullable = false)
  private Post post;
  
  // Many comments by one user
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "author_id", nullable = false)
  private User author;
  
  @CreationTimestamp
  private LocalDateTime createdAt;
  
  @UpdateTimestamp
  private LocalDateTime updatedAt;
}
```

---

## 4.3 DTO (Data Transfer Object) Definitions

### **Why DTOs?**
- Don't expose all entity fields in API responses
- Separate API contract from database schema
- Enable API versioning
- Security (avoid leaking sensitive data like password hashes)

### **Post DTOs**

**CreatePostRequest:**
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreatePostRequest {
  
  @NotBlank(message = "Title is required")
  @Length(min = 5, max = 500)
  private String title;
  
  @NotBlank(message = "Content is required")
  private String content;
  
  @NotNull
  private PostStatus status;
  
  private String featuredImageUrl;
  
  private String excerpt;
  
  @NotEmpty(message = "At least one category is required")
  private Set<Long> categoryIds;
  
  private Set<Long> tagIds;
}
```

**PostResponse:**
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PostResponse {
  
  private Long id;
  private String title;
  private String content;
  private PostStatus status;
  private String excerpt;
  private LocalDateTime createdAt;
  private LocalDateTime updatedAt;
  private LocalDateTime publishedAt;
  
  // Nested objects
  private UserDto author;
  private Set<CategoryDto> categories;
  private Set<TagDto> tags;
  
  // Statistics
  private Integer commentCount;
  private Integer viewCount;
}
```

**UpdatePostRequest:**
```java
@Data
public class UpdatePostRequest {
  
  @NotBlank
  private String title;
  
  @NotBlank
  private String content;
  
  @NotNull
  private PostStatus status;
  
  private Set<Long> categoryIds;
  private Set<Long> tagIds;
}
```

---

### **Authentication DTOs**

**LoginRequest:**
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginRequest {
  
  @Email
  private String email;
  
  @NotBlank
  private String password;
}
```

**AuthResponse:**
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
  
  private String token;
  private String tokenType = "Bearer";
  private UserDto user;
}
```

**UserDto:**
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
  
  private Long id;
  private String email;
  private String name;
  private String profilePictureUrl;
  private String bio;
  private LocalDateTime createdAt;
}
```

---

## 4.4 Database Relationships Explained

### **1:N (One-to-Many) Relationships**

**Example: User → Posts**
```
One user can write many posts
One post belongs to exactly one user

┌─────────────┐        ┌──────────┐
│    users    │ 1    N │  posts   │
│ id=1        │───────→│ id=101   │
│ name=John   │        │ author_id=1
│             │        │ id=102   │
│             │        │ author_id=1
│             │        │ id=103   │
│             │        │ author_id=1
└─────────────┘        └──────────┘
```

**SQL Query:**
```sql
-- Get all posts by user 1
SELECT * FROM posts WHERE author_id = 1;

-- Get user with all posts
SELECT u.*, p.* FROM users u 
LEFT JOIN posts p ON u.id = p.author_id 
WHERE u.id = 1;
```

**Java Code:**
```java
User user = userRepository.findById(1L).get();
Set<Post> userPosts = user.getPosts();  // Returns all posts by this user
```

---

### **M:N (Many-to-Many) Relationships**

**Example: Posts ↔ Categories**
```
Many posts can belong to many categories
Many categories can contain many posts

┌────────────┐                    ┌──────────────┐
│   posts    │   post_category    │ categories   │
│ id=101     │───────────────────→│ id=5 (Java)  │
│ title=...  │                    │              │
│            │─────────────────→  │ id=8 (Web)   │
│ id=102     │    pk: (post_id,   │              │
│            │        category_id) │ id=12 (DB)   │
└────────────┘                    └──────────────┘

post_category table:
┌─────────┬─────────────┐
│ post_id │ category_id │
├─────────┼─────────────┤
│   101   │      5      │ Post 101 in Java category
│   101   │      8      │ Post 101 in Web category
│   102   │      5      │ Post 102 in Java category
│   102   │     12      │ Post 102 in DB category
└─────────┴─────────────┘
```

**SQL Query:**
```sql
-- Get all categories for post 101
SELECT c.* FROM categories c
JOIN post_category pc ON c.id = pc.category_id
WHERE pc.post_id = 101;

-- Get all posts in Java category
SELECT p.* FROM posts p
JOIN post_category pc ON p.id = pc.post_id
WHERE pc.category_id = 5;
```

**Java Code:**
```java
Post post = postRepository.findById(101L).get();
Set<Category> postCategories = post.getCategories();

Category category = categoryRepository.findById(5L).get();
Set<Post> categoryPosts = category.getPosts();
```

---

## 4.5 Data Constraints & Validation

### **Database Level Constraints**

| Constraint | Example | Purpose |
|-----------|---------|---------|
| **PRIMARY KEY** | `id BIGSERIAL PRIMARY KEY` | Unique identifier |
| **UNIQUE** | `email VARCHAR(255) UNIQUE` | No duplicate emails |
| **NOT NULL** | `title VARCHAR NOT NULL` | Required fields |
| **FOREIGN KEY** | `author_id REFERENCES users(id)` | Referential integrity |
| **CHECK** | `status IN ('DRAFT', 'PUBLISHED')` | Valid values only |
| **DEFAULT** | `status DEFAULT 'DRAFT'` | Default value |
| **INDEX** | `CREATE INDEX idx_posts_author ON posts(author_id)` | Query performance |

---

### **Application Level Validation (DTOs)**

```java
@Data
public class CreatePostRequest {
  
  @NotBlank(message = "Title cannot be empty")
  @Length(min = 5, max = 500, message = "Title must be 5-500 characters")
  private String title;
  
  @NotBlank(message = "Content required")
  @Length(min = 50, message = "Content must be at least 50 characters")
  private String content;
  
  @NotEmpty(message = "Select at least one category")
  private Set<Long> categoryIds;
}
```

**Validation Error Response:**
```json
{
  "status": 400,
  "message": "Validation failed",
  "errors": {
    "title": "Title must be 5-500 characters",
    "categoryIds": "Select at least one category"
  }
}
```

---

## 4.6 Sample Data Initialization

**DataInitializer.java:**
```java
@Component
@Slf4j
public class DataInitializer implements ApplicationRunner {
  
  @Autowired
  private UserRepository userRepository;
  
  @Autowired
  private CategoryRepository categoryRepository;
  
  @Autowired
  private PostRepository postRepository;
  
  @Override
  public void run(ApplicationArguments args) throws Exception {
    if (userRepository.count() == 0) {
      // Create sample users
      User user1 = new User();
      user1.setEmail("john@example.com");
      user1.setPassword(passwordEncoder.encode("password123"));
      user1.setName("John Doe");
      userRepository.save(user1);
      
      // Create sample categories
      Category java = new Category();
      java.setName("Java");
      java.setSlug("java");
      categoryRepository.save(java);
      
      // Create sample posts
      Post post1 = new Post();
      post1.setTitle("Getting Started with Spring Boot");
      post1.setContent("...");
      post1.setAuthor(user1);
      post1.setStatus(PostStatus.PUBLISHED);
      post1.getCategories().add(java);
      postRepository.save(post1);
      
      log.info("Sample data initialized");
    }
  }
}
```

---

## 4.7 Database Query Examples

### **Fetch a Post with All Relations**
```java
@Query("SELECT DISTINCT p FROM Post p " +
       "LEFT JOIN FETCH p.author " +
       "LEFT JOIN FETCH p.categories " +
       "LEFT JOIN FETCH p.tags " +
       "WHERE p.id = :id")
Optional<Post> findPostWithDetails(@Param("id") Long id);
```

### **Search Posts by Title**
```java
List<Post> findByTitleContainingIgnoreCase(String title);
```

### **Get Posts by Category and Status**
```java
List<Post> findByCategories_IdAndStatus(Long categoryId, PostStatus status);
```

### **Get Recent Published Posts**
```java
@Query("SELECT p FROM Post p WHERE p.status = 'PUBLISHED' " +
       "ORDER BY p.publishedAt DESC LIMIT 10")
List<Post> getRecentPublishedPosts();
```

---

## 4.8 Performance Optimization

### **Lazy vs Eager Loading**

**Lazy Loading (Default):**
```java
@ManyToOne(fetch = FetchType.LAZY)
private User author;  // Not loaded until accessed
```

**Eager Loading:**
```java
@ManyToOne(fetch = FetchType.EAGER)
private User author;  // Always loaded with post
```

### **N+1 Query Problem**

**Bad:**
```java
// Causes N+1 queries (1 to fetch posts, N to fetch each author)
List<Post> posts = postRepository.findAll();
for (Post post : posts) {
  System.out.println(post.getAuthor().getName());
}
```

**Good:**
```java
// Uses JOIN FETCH to load everything in 1 query
@Query("SELECT DISTINCT p FROM Post p JOIN FETCH p.author")
List<Post> findAllWithAuthor();
```

### **Indexes**

```sql
-- Speed up author lookups
CREATE INDEX idx_posts_author ON posts(author_id);

-- Speed up status filtering
CREATE INDEX idx_posts_status ON posts(status);

-- Speed up category filtering
CREATE INDEX idx_post_category_category ON post_category(category_id);
```

---

## 4.9 Database Migration Strategy

### **Using Flyway/Liquibase**

**Migration File:** `V1__Initial_Schema.sql`
```sql
-- Create tables in correct order (handle FK constraints)
CREATE TABLE users (...);
CREATE TABLE categories (...);
CREATE TABLE posts (...);
CREATE TABLE post_category (...);

-- Apply constraints
ALTER TABLE posts 
ADD CONSTRAINT fk_posts_author 
FOREIGN KEY (author_id) REFERENCES users(id);
```

**Hibernate Auto-generation (for development):**
```properties
spring.jpa.hibernate.ddl-auto=create-drop  # Development
spring.jpa.hibernate.ddl-auto=validate     # Production
```

---

---

## 📊 Summary Comparison Table

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 18 + TypeScript | User interface |
| **Routing** | React Router 7 | Client-side navigation |
| **HTTP Client** | Axios | API communication |
| **Styling** | Tailwind CSS + NextUI | UI styling |
| **Rich Editor** | Tiptap | Blog content editing |
| **Backend API** | Spring Boot 3.5 | REST API server |
| **Web Framework** | Spring MVC | Request handling |
| **ORM** | Spring Data JPA | Database mapping |
| **Database** | PostgreSQL | Data persistence |
| **Security** | Spring Security + JWT | Authentication & authorization |
| **Build Tools** | Maven (backend), Vite (frontend) | Project compilation |

---

## 🚀 Deployment Architecture

```
Frontend (React)
    ↓ (API calls with JWT)
Backend (Spring Boot)
    ↓ (SQL queries)
PostgreSQL Database
    ↓ (Data storage)
```

---

**This completes the 4-part breakdown of your Blog Platform project!** 

Each part covers the essential concepts, technologies, and implementation details you need to understand the full system. Use this as a reference for development, debugging, and explaining the project to others.
