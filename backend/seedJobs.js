import mongoose from "mongoose";
import "dotenv/config";
import connectDB from "./config/mongodb.js";
import userModel from "./models/userModel.js";
import jobModel from "./models/jobModel.js";

const sampleJobs = [
    {
        title: "Frontend Engineer (React)",
        description: "We are looking for a skilled Frontend Engineer with strong React.js skills to build interactive and high-performance user interfaces. You will collaborate with designers and back-end engineers to implement clean UI layouts and optimize applications for speed and responsiveness.",
        company: "PixelCraft Technologies",
        location: "Remote (USA)",
        category: "Software Development",
        jobType: "Remote",
        salary: 110000,
        requirements: ["3+ years experience with React.js & Redux/Zustand", "Strong CSS, Flexbox, Grid & responsive design skills", "Familiarity with RESTful APIs and modern frontend tooling (Vite, Webpack)"]
    },
    {
        title: "Fullstack Developer (MERN)",
        description: "Join our agile team to build and maintain scalable web applications. You will work on both frontend React interfaces and backend Node.js APIs, designing database models in MongoDB and integrating third-party payment and auth APIs.",
        company: "DevSync Studios",
        location: "San Francisco, CA",
        category: "Software Development",
        jobType: "Full-time",
        salary: 135000,
        requirements: ["Proficiency in MongoDB, Express, React, and Node.js", "Experience building and securing REST APIs", "Familiarity with JWT and authentication platforms (Clerk, Auth0)"]
    },
    {
        title: "UI/UX Product Designer",
        description: "We are seeking a creative Product Designer to design beautiful interfaces and map out intuitive user experiences. You will conduct user research, create wireframes and high-fidelity mockups, and work closely with developers to make design ideas a reality.",
        company: "Starlight Digital",
        location: "New York, NY",
        category: "Design",
        jobType: "Full-time",
        salary: 95000,
        requirements: ["Strong portfolio demonstrating UI/UX principles and layout systems", "Expert level in Figma or Adobe XD", "Ability to collaborate and accept constructive design critiques"]
    },
    {
        title: "DevOps & Cloud Engineer",
        description: "Maintain and scale our AWS infrastructure. You will set up CI/CD pipelines, monitor application health, configure load balancers, and manage cloud environments for dev, staging, and production versions of our platforms.",
        company: "CloudScale Inc.",
        location: "Chicago, IL",
        category: "Operations",
        jobType: "Full-time",
        salary: 140000,
        requirements: ["Hands-on experience with AWS services (EC2, S3, RDS, ECS)", "Proficiency in Docker and Kubernetes", "Strong scriptwriting skills (Bash, Python) and CI/CD tools (GitHub Actions, Jenkins)"]
    },
    {
        title: "Product Marketing Manager",
        description: "Drive growth and user engagement for our B2B SaaS platform. You will plan launch strategies, compile competitor analysis reports, create product messaging resources, and manage multi-channel digital marketing campaigns.",
        company: "SaaSify Systems",
        location: "Austin, TX",
        category: "Marketing",
        jobType: "Full-time",
        salary: 90000,
        requirements: ["2+ years experience in digital product marketing", "Strong copywriting and project management skills", "Expertise with analytical tools (Google Analytics, Mixpanel, Hubspot)"]
    },
    {
        title: "Technical Writing Intern",
        description: "Help us build comprehensive, developer-friendly documentation for our open-source API tools. You will write code tutorials, API reference pages, and setup guides under the mentorship of senior engineers.",
        company: "API-Forge LLC",
        location: "Remote (Global)",
        category: "Content Creation",
        jobType: "Part-time",
        salary: 40000,
        requirements: ["Basic understanding of programming logic (Javascript, Python)", "Excellent written communication and explanation skills", "Experience with Markdown and Git/GitHub is a plus"]
    }
];

const seedDatabase = async () => {
    try {
        await connectDB();

        // Clear existing jobs and mock recruiters
        await jobModel.deleteMany({});
        console.log("Cleared old jobs");

        // Find or create a mock recruiter user to link the jobs to
        let recruiter = await userModel.findOne({ role: "recruiter" });
        if (!recruiter) {
            recruiter = new userModel({
                clerkId: "user_mock_recruiter_12345",
                email: "recruiter_mock@example.com",
                name: "Sarah Jenkins (Mock Recruiter)",
                profileImage: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop",
                role: "recruiter",
                jobPostCredits: 10
            });
            await recruiter.save();
            console.log("Created mock recruiter:", recruiter.name);
        }

        // Add recruiter ID to jobs
        const jobsToInsert = sampleJobs.map(job => ({
            ...job,
            postedBy: recruiter._id
        }));

        await jobModel.insertMany(jobsToInsert);
        console.log(`Successfully seeded ${jobsToInsert.length} sample jobs!`);

        mongoose.connection.close();
        console.log("Database connection closed");
    } catch (error) {
        console.log("Seeding error:", error);
        process.exit(1);
    }
};

seedDatabase();
