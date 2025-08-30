# AI Teachers Tool - AI-Powered Teaching Tools

## Overview
The AI Teachers Tool is a comprehensive suite of AI-powered tools that help teachers create personalized content, assessments, and lesson plans. It integrates with FastAPI backends to generate customized educational materials.

## Tools Available

### 1. Lesson Planner
The Lesson Planner helps teachers create comprehensive lesson plans based on their syllabus and teaching preferences.

### 2. Assessment Generator
The Assessment Generator creates personalized assessments and quizzes with AI-powered question generation.

### 3. Term Planner
The Term Planner generates comprehensive term plans aligned with curriculum standards.

## Features

### Lesson Planner
- **File Upload**: Upload syllabus files (PDF, DOC, DOCX)
- **Class Configuration**: Set number of classes and duration
- **Teaching Style Selection**: Choose from various teaching methodologies
- **Homework Level**: Configure homework intensity
- **Additional Notes**: Add specific requirements or context
- **AI Generation**: Generate comprehensive lesson plans using AI
- **PDF Download**: Download generated plans as printable PDFs

### Assessment Generator
- **Question Types**: Multiple choice, True/False, Short Answer, Essay, Fill in the Blanks, Matching, Problem Solving, Critical Thinking
- **Subject Selection**: Choose from various academic subjects
- **Grade Level**: Elementary, Middle School, High School, College/University, Adult Education
- **Difficulty Levels**: Beginner, Intermediate, Advanced, Expert
- **Question Count**: 5 to 50 questions
- **Time Limits**: Optional time constraints (15 min to 120 min)
- **Content Description**: Detailed topic and concept specification
- **AI Generation**: Generate personalized assessments using AI
- **PDF Download**: Download assessments as printable PDFs

### Available Teaching Styles
- Interactive
- Lecture-based
- Project-based
- Collaborative
- Inquiry-based
- Blended
- Flipped Classroom
- Experiential

### Homework Levels
- Light
- Moderate
- Heavy
- None

## API Integration

### Lesson Planner
The lesson planner integrates with the following backend endpoint:
```
POST https://eadteacherstoolbackendfastapi-production.up.railway.app/api/v1/lesson-plan/generate
```

#### Request Schema
```json
{
  "syllabus_filename": "string",
  "number_of_classes": 0,
  "class_duration": "string",
  "teaching_style": "string",
  "homework_level": "string",
  "generated_plan": "string"
}
```

### Assessment Generator
The assessment generator integrates with the following backend endpoint:
```
POST https://eadteacherstoolbackendfastapi-production.up.railway.app/api/v1/assessment/generate
```

#### Request Schema
```json
{
  "question_types": ["string"],
  "text_content": "string",
  "generated_assessment": "string"
}
```

#### Additional Fields (Optional)
- `assessment_subject`: Subject area
- `grade_level`: Educational level
- `difficulty_level`: Complexity level
- `number_of_questions`: Question count
- `time_limit`: Time constraint
- `additional_requirements`: Extra specifications

### File Upload
- Supports PDF, DOC, and DOCX files
- Drag and drop functionality
- File validation and preview
- Sample syllabus PDF available for testing

## Usage

1. **Navigate to Lesson Planner**: Click on the Lesson Planner card from the home page
2. **Upload Syllabus**: Select or drag & drop your syllabus file
3. **Configure Settings**: 
   - Choose number of classes (1-10)
   - Select class duration (30 min - 120 min)
   - Pick teaching style
   - Set homework level
4. **Add Notes**: Include any specific requirements or context
5. **Generate Plan**: Click "Generate Lesson Plan" button
6. **Review & Download**: View the generated plan and download as PDF

## Technical Details

### Frontend Technologies
- HTML5, CSS3, JavaScript (ES6+)
- Responsive design with CSS Grid and Flexbox
- Modern UI with smooth animations and transitions
- File drag & drop support

### Styling
- CSS Custom Properties (CSS Variables)
- Inter font family for modern typography
- Orange accent color scheme (#ea580c)
- Responsive breakpoints for mobile and tablet

### Error Handling
- Form validation
- Network error handling
- User-friendly error messages
- Loading states and feedback

## Browser Support
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## Development

### File Structure
```
# Lesson Planner
lesson-planner.html    # Main HTML file
lesson-planner.css     # Stylesheet
lesson-planner.js      # JavaScript functionality

# Assessment Generator
assessment-generator.html    # Main HTML file
assessment-generator.css     # Stylesheet
assessment-generator.js      # JavaScript functionality

# Term Planner
term-planner.html      # Main HTML file
term-planner.css       # Stylesheet
term-planner.js        # JavaScript functionality
```

### Key Functions
- `displayGeneratedPlan(data)`: Renders generated plan in modal
- `processMarkdown(content)`: Converts markdown to HTML
- `downloadLessonPlan()`: Generates and downloads PDF
- `showError(message)`: Displays error notifications

## Sample Files
- `Term Plan - Download.pdf`: Sample syllabus file for testing

## Contributing
This tool is part of the AI Teachers Tool suite developed by Techno Group Originator. For contributions or issues, please contact the development team.

## License
© 2025 Techno Group Originator. All rights reserved. 