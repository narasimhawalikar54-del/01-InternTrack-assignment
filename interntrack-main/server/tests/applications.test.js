const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const { Application } = require('../models/Application');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
}, 60000);

afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    await Application.deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

const validApplication = {
  company: 'Frigga Cloud Labs',
  role: 'Software Developer Intern',
  location: 'Bengaluru, India',
  employmentType: 'Internship',
  salary: '25000/month',
  appliedDate: '2026-12-10T00:00:00.000Z',
  status: 'Applied',
  description: 'MERN stack internship working on cloud applications.',
  jobUrl: 'https://www.friggacloud.com/careers',
  recruiterName: 'Ananya Sharma',
  recruiterEmail: 'ananya@friggacloud.com',
  interviewDate: '2026-12-20T10:00:00.000Z',
  notes: 'Initial application submitted.',
};

describe('InternTrack REST API Integration Tests', () => {
  describe('POST /api/applications', () => {
    it('should create a new application with valid data', async () => {
      const res = await request(app)
        .post('/api/applications')
        .send(validApplication);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toMatchObject({
        company: 'Frigga Cloud Labs',
        role: 'Software Developer Intern',
        employmentType: 'Internship',
        status: 'Applied',
      });
      expect(res.body.data._id).toBeDefined();
      expect(res.body.data.createdAt).toBeDefined();
    });

    it('should reject missing required fields', async () => {
      const res = await request(app)
        .post('/api/applications')
        .send({ company: 'Acme Corp' });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Job role is required/i);
    });

    it('should reject invalid email, invalid URL, and invalid status', async () => {
      const res = await request(app)
        .post('/api/applications')
        .send({
          ...validApplication,
          recruiterEmail: 'not-an-email',
          jobUrl: 'ftp://invalid-url',
          status: 'OfferAccepted',
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
    });

    it('should reject duplicate application for the same company, role, and date', async () => {
      await request(app).post('/api/applications').send(validApplication);

      const res = await request(app)
        .post('/api/applications')
        .send({
          ...validApplication,
          company: 'frigga cloud labs',
          role: 'software developer intern',
        });

      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/already exists/i);
    });
  });

  describe('GET /api/applications (search, filter, sort, pagination)', () => {
    beforeEach(async () => {
      await Application.insertMany([
        {
          company: 'Google',
          role: 'SWE Intern',
          location: 'Hyderabad',
          employmentType: 'Internship',
          appliedDate: new Date('2026-12-01'),
          status: 'Interview',
        },
        {
          company: 'Amazon',
          role: 'SDE 1',
          location: 'Bengaluru',
          employmentType: 'Full-time',
          appliedDate: new Date('2026-12-05'),
          status: 'Assessment',
        },
        {
          company: 'Microsoft',
          role: 'Frontend Intern',
          location: 'Noida',
          employmentType: 'Internship',
          appliedDate: new Date('2026-12-08'),
          status: 'Selected',
        },
        {
          company: 'Netflix',
          role: 'Backend Engineer',
          location: 'Remote',
          employmentType: 'Full-time',
          appliedDate: new Date('2026-11-20'),
          status: 'Rejected',
        },
      ]);
    });

    it('should retrieve all applications with pagination metadata', async () => {
      const res = await request(app).get('/api/applications');

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(4);
      expect(res.body.pagination.total).toBe(4);
    });

    it('should search by company name and job role', async () => {
      const byCompany = await request(app).get('/api/applications?search=amaz');
      expect(byCompany.statusCode).toBe(200);
      expect(byCompany.body.data).toHaveLength(1);
      expect(byCompany.body.data[0].company).toBe('Amazon');

      const byRole = await request(app).get('/api/applications?search=Frontend');
      expect(byRole.statusCode).toBe(200);
      expect(byRole.body.data).toHaveLength(1);
      expect(byRole.body.data[0].company).toBe('Microsoft');
    });

    it('should filter by status and employmentType', async () => {
      const res = await request(app).get(
        '/api/applications?status=Internship'
      );
      expect(res.statusCode).toBe(400);

      const filtered = await request(app).get(
        '/api/applications?status=Selected&employmentType=Internship'
      );
      expect(filtered.statusCode).toBe(200);
      expect(filtered.body.data).toHaveLength(1);
      expect(filtered.body.data[0].company).toBe('Microsoft');
    });

    it('should sort alphabetically by company name and by appliedDate', async () => {
      const alphaAsc = await request(app).get(
        '/api/applications?sortBy=company&sortOrder=asc'
      );
      expect(alphaAsc.statusCode).toBe(200);
      expect(alphaAsc.body.data.map((a) => a.company)).toEqual([
        'Amazon',
        'Google',
        'Microsoft',
        'Netflix',
      ]);

      const dateDesc = await request(app).get(
        '/api/applications?sortBy=appliedDate&sortOrder=desc'
      );
      expect(dateDesc.statusCode).toBe(200);
      expect(dateDesc.body.data.map((a) => a.company)).toEqual([
        'Microsoft',
        'Amazon',
        'Google',
        'Netflix',
      ]);
    });
  });

  describe('GET /api/applications/:id, PUT, DELETE & ID Validation', () => {
    it('should retrieve, update, and delete a single application', async () => {
      const created = await Application.create(validApplication);

      // Get single
      const getRes = await request(app).get(`/api/applications/${created._id}`);
      expect(getRes.statusCode).toBe(200);
      expect(getRes.body.data.company).toBe('Frigga Cloud Labs');

      // Update status and notes
      const putRes = await request(app)
        .put(`/api/applications/${created._id}`)
        .send({ status: 'Interview', notes: 'Technical round scheduled' });
      expect(putRes.statusCode).toBe(200);
      expect(putRes.body.data.status).toBe('Interview');
      expect(putRes.body.data.notes).toBe('Technical round scheduled');

      // Delete
      const delRes = await request(app).delete(
        `/api/applications/${created._id}`
      );
      expect(delRes.statusCode).toBe(200);

      const afterDelete = await request(app).get(
        `/api/applications/${created._id}`
      );
      expect(afterDelete.statusCode).toBe(404);
    });

    it('should return 400 for invalid MongoDB ObjectId', async () => {
      const res = await request(app).get('/api/applications/invalid-id-123');
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Invalid application ID/i);
    });

    it('should return 404 for non-existent valid ObjectId', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app).get(`/api/applications/${fakeId}`);
      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/applications/stats', () => {
    it('should calculate real dashboard and analytics statistics from MongoDB', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      await Application.insertMany([
        {
          company: 'Alpha',
          role: 'Intern',
          location: 'Remote',
          employmentType: 'Internship',
          appliedDate: new Date('2026-11-10'),
          status: 'Applied',
        },
        {
          company: 'Beta',
          role: 'Intern',
          location: 'Pune',
          employmentType: 'Internship',
          appliedDate: new Date('2026-12-02'),
          status: 'Assessment',
        },
        {
          company: 'Gamma',
          role: 'Developer',
          location: 'Bengaluru',
          employmentType: 'Full-time',
          appliedDate: new Date('2026-12-05'),
          status: 'Interview',
          interviewDate: tomorrow,
        },
        {
          company: 'Delta',
          role: 'Engineer',
          location: 'Hyderabad',
          employmentType: 'Full-time',
          appliedDate: new Date('2026-12-08'),
          status: 'Selected',
        },
        {
          company: 'Epsilon',
          role: 'Intern',
          location: 'Chennai',
          employmentType: 'Internship',
          appliedDate: new Date('2026-12-09'),
          status: 'Rejected',
        },
      ]);

      const res = await request(app).get('/api/applications/stats');

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.summary).toEqual({
        total: 5,
        applied: 1,
        assessment: 1,
        interview: 1,
        selected: 1,
        rejected: 1,
      });
      expect(res.body.data.employmentTypeDistribution).toEqual([
        { type: 'Internship', count: 3, percentage: 60 },
        { type: 'Full-time', count: 2, percentage: 40 },
      ]);
      expect(res.body.data.monthlyTrends.length).toBeGreaterThanOrEqual(2);
      expect(res.body.data.upcomingInterviews).toHaveLength(1);
      expect(res.body.data.upcomingInterviews[0].company).toBe('Gamma');
      expect(res.body.data.selectionRejectionStats.selectionRate).toBe(20);
      expect(res.body.data.selectionRejectionStats.rejectionRate).toBe(20);
    });
  });

  describe('Error handling for unknown routes and health check', () => {
    it('should return 404 for unknown API routes', async () => {
      const res = await request(app).get('/api/nonexistent');
      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it('should return 200 on /api/health when DB is connected', async () => {
      const res = await request(app).get('/api/health');
      expect(res.statusCode).toBe(200);
      expect(res.body.database).toBe('connected');
    });
  });
});
