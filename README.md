# Formio React App

Complete React implementation of Form.io integration, ported from Flutter application.

## Features

- ✅ Form.io integration with iframe communication
- ✅ Intake/Output form management
- ✅ Form submission and updates
- ✅ Patient/IPD admission tracking
- ✅ Custom CSS support
- ✅ Validation handling
- ✅ Loading and error states
- ✅ Responsive design

## Tech Stack

- **React 18** - Modern React with hooks
- **Vite** - Fast build tool and dev server
- **React Router v6** - Client-side routing
- **Axios** - HTTP client for API calls
- **Form.io** - Dynamic form rendering
- **CSS Modules** - Component-scoped styling

## Project Structure

```
src/
├── components/
│   └── formio/           # Form.io wrapper component
├── features/
│   └── intake-output/    # Intake/Output feature
├── services/
│   ├── apiService.js     # HTTP client
│   └── formioService.js  # Form.io HTML generation
├── utils/
│   └── formioUtils.js    # Utility functions
├── types/
│   └── formio.types.js   # Type definitions
├── App.jsx               # Main app component
└── main.jsx              # Entry point

public/
└── formio/
    ├── formio_app.js     # Form.io JavaScript
    └── formio_template.html # Form.io HTML template
```

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env.local` file:

```bash
cp .env.example .env.local
```

Update the API base URL in `.env.local`:

```
VITE_API_BASE_URL=http://your-api-server.com/api
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Build for Production

```bash
npm run build
```

The production build will be in the `dist/` folder.

### 5. Preview Production Build

```bash
npm run preview
```

## API Configuration

The app expects the following API endpoints:

### Form Definitions

- `GET /api/form-definitions/{code}?domain={domain}` - Get form schema

### Form Submissions

- `POST /api/form-submissions` - Create new form submission
- `PUT /api/form-submissions/{id}` - Update existing submission
- `GET /api/form-submissions?patientId={id}&processType={type}` - List submissions

## Authentication

The app uses Bearer token authentication. Set the auth token in localStorage:

```javascript
localStorage.setItem('authToken', 'your-jwt-token');
localStorage.setItem('facilityId', 'your-facility-id');
```

## Usage Example

### Basic Form Integration

```jsx
import FormioComponent from './components/formio/FormioComponent';

function MyForm() {
  const formRef = useRef();

  const handleSubmit = async (submission) => {
    console.log('Form data:', submission.data);
    // Save to API
  };

  return (
    <FormioComponent
      ref={formRef}
      config={{
        formSchema: myFormSchema,
        initialData: {},
        readOnly: false,
        enableValidation: true
      }}
      onSubmit={handleSubmit}
      onReady={() => console.log('Form ready')}
      onError={(error) => console.error('Form error:', error)}
    />
  );
}
```

### External Submit

```jsx
// Trigger form submission from external button
const handleExternalSubmit = () => {
  formRef.current.submitForm();
};

<button onClick={handleExternalSubmit}>Submit Form</button>
```

## Custom Styling

You can inject custom CSS into forms:

```jsx
<FormioComponent
  config={{
    formSchema: schema,
    customCss: `
      .formio-container {
        padding: 20px;
      }
      .form-control {
        border-radius: 8px;
      }
    `
  }}
/>
```

## Development

### Hot Reload

Vite provides instant hot module replacement (HMR) during development.

### Linting

```bash
npm run lint
```

### Type Checking

The project uses JSDoc for type definitions. You can add TypeScript support if needed.

## Deployment

### Vercel

```bash
npm install -g vercel
vercel
```

### Netlify

```bash
npm install -g netlify-cli
netlify deploy
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 5173
CMD ["npm", "run", "preview", "--", "--host"]
```

## Troubleshooting

### Form not loading

- Check browser console for errors
- Verify API endpoints are accessible
- Check network tab for failed requests
- Ensure form schema is valid JSON

### Authentication issues

- Verify authToken in localStorage
- Check API response headers
- Ensure CORS is configured on server

### Styling issues

- Clear browser cache
- Check custom CSS syntax
- Verify CSS module imports

## License

MIT

## Credits

Ported from Flutter Form.io implementation by the Aarogya One EMR team.
# formio-react-app
