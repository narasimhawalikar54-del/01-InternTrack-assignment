require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { Application } = require('../models/Application');

const now = new Date();
const daysOffset = (days) => {
  const d = new Date(now);
  d.setDate(d.getDate() + days);
  return d;
};

const sampleApplications = [
  {
    company: 'Frigga Cloud Labs',
    role: 'Software Developer Intern',
    location: 'Bengaluru, India (Hybrid)',
    employmentType: 'Internship',
    salary: '₹25,000 / month',
    appliedDate: daysOffset(-6),
    status: 'Interview',
    description:
      'Full-stack MERN development internship building cloud monitoring and automation dashboards.',
    jobUrl: 'https://www.friggacloud.com/careers',
    recruiterName: 'Ananya Sharma',
    recruiterEmail: 'ananya.sharma@friggacloud.com',
    interviewDate: daysOffset(3),
    notes: 'Prepare MERN architecture walkthrough, REST validation, and Code0 documentation.',
  },
  {
    company: 'Razorpay',
    role: 'Frontend Engineering Intern',
    location: 'Bengaluru, India',
    employmentType: 'Internship',
    salary: '₹40,000 / month',
    appliedDate: daysOffset(-18),
    status: 'Assessment',
    description:
      'Build accessible React payment checkout components and optimize frontend bundle performance.',
    jobUrl: 'https://razorpay.com/jobs/',
    recruiterName: 'Vikram Mehta',
    recruiterEmail: 'vikram.mehta@razorpay.com',
    interviewDate: daysOffset(5),
    notes: 'Completed coding round; system design & React debugging round next.',
  },
  {
    company: 'Atlassian',
    role: 'Software Engineer Intern',
    location: 'Remote / Bengaluru',
    employmentType: 'Internship',
    salary: '₹80,000 / month',
    appliedDate: daysOffset(-35),
    status: 'Selected',
    description:
      'Work with Jira Cloud platform teams on scalable microservices and React UI components.',
    jobUrl: 'https://www.atlassian.com/company/careers',
    recruiterName: 'Priya Nair',
    recruiterEmail: 'priya.nair@atlassian.com',
    interviewDate: null,
    notes: 'Offer received after 2 technical + 1 values interview.',
  },
  {
    company: 'Postman',
    role: 'Junior Backend Developer',
    location: 'Bengaluru, India',
    employmentType: 'Full-time',
    salary: '₹14 LPA',
    appliedDate: daysOffset(-24),
    status: 'Rejected',
    description:
      'Design and maintain Node.js APIs powering API testing and collaboration workflows.',
    jobUrl: 'https://www.postman.com/company/careers/',
    recruiterName: 'Rohan Kulkarni',
    recruiterEmail: 'rohan.k@postman.com',
    interviewDate: null,
    notes: 'Strong API skills; need to improve distributed caching depth.',
  },
  {
    company: 'Zoho Corporation',
    role: 'Software Developer (Fresher)',
    location: 'Chennai, India',
    employmentType: 'Full-time',
    salary: '₹8.5 LPA',
    appliedDate: daysOffset(-3),
    status: 'Applied',
    description:
      'Develop SaaS productivity web applications with clean RESTful services and responsive UI.',
    jobUrl: 'https://www.zoho.com/careers/',
    recruiterName: 'Deepak Menon',
    recruiterEmail: 'deepak.menon@zoho.com',
    interviewDate: null,
    notes: 'Submitted portfolio and GitHub links.',
  },
  {
    company: 'Groww',
    role: 'Full Stack Developer Intern',
    location: 'Bengaluru, India',
    employmentType: 'Internship',
    salary: '₹35,000 / month',
    appliedDate: daysOffset(-11),
    status: 'Interview',
    description:
      'Build investment analytics tools using React, Node.js, and MongoDB.',
    jobUrl: 'https://groww.in/careers',
    recruiterName: 'Sneha Verma',
    recruiterEmail: 'sneha.verma@groww.in',
    interviewDate: daysOffset(1),
    notes: 'Technical interview tomorrow at 11:00 AM IST.',
  },
  {
    company: 'Swiggy',
    role: 'Associate Software Engineer',
    location: 'Hyderabad, India',
    employmentType: 'Full-time',
    salary: '₹12 LPA',
    appliedDate: daysOffset(-45),
    status: 'Applied',
    description:
      'Collaborate on real-time order tracking and merchant portal services.',
    jobUrl: 'https://careers.swiggy.com/',
    recruiterName: '',
    recruiterEmail: '',
    interviewDate: null,
    notes: 'Applied via university placement portal.',
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();
    await Application.deleteMany({});
    const inserted = await Application.insertMany(sampleApplications);
    console.log(`Seeded ${inserted.length} sample applications successfully.`);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();
