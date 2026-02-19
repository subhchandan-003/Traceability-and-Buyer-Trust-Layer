require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Org = require('../models/Org');
const Product = require('../models/Product');
const Batch = require('../models/Batch');
const BatchVersion = require('../models/BatchVersion');
const Document = require('../models/Document');
const AccessGrant = require('../models/AccessGrant');
const AuditEvent = require('../models/AuditEvent');
const Message = require('../models/Message');
const BuyerRequest = require('../models/BuyerRequest');

const runSeed = async () => {
  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Org.deleteMany({}),
    Product.deleteMany({}),
    Batch.deleteMany({}),
    BatchVersion.deleteMany({}),
    Document.deleteMany({}),
    AccessGrant.deleteMany({}),
    AuditEvent.deleteMany({}),
    Message.deleteMany({}),
    BuyerRequest.deleteMany({}),
  ]);

  // ═══════════════════════════════════════════════════
  // ── Organizations ──
  // ═══════════════════════════════════════════════════
  const fpoOrg = await Org.create({
    name: 'Nilgiri Spice Collective',
    type: 'FPO',
    status: 'active',
  });

  const buyerOrg = await Org.create({
    name: 'GlobalFoods Trading Ltd',
    type: 'BUYER',
    status: 'active',
  });

  const buyerOrg2 = await Org.create({
    name: 'EuroSpice GmbH',
    type: 'BUYER',
    status: 'active',
  });

  const testOrg = await Org.create({
    name: 'Test Organization',
    type: 'FPO',
    status: 'active',
  });

  // ═══════════════════════════════════════════════════
  // ── Users ──
  // ═══════════════════════════════════════════════════
  const testUser = await User.create({
    email: 'master@test.org',
    passwordHash: 'test@123',
    name: 'Test Master',
    role: 'ADMIN',
    orgId: testOrg._id,
  });

  const admin = await User.create({
    email: 'admin@nilgirispice.org',
    passwordHash: 'Admin@123',
    name: 'Subhchandan Das',
    role: 'ADMIN',
    orgId: fpoOrg._id,
  });

  const qa = await User.create({
    email: 'qa@nilgirispice.org',
    passwordHash: 'Qa@12345',
    name: 'Arjun Mehta',
    role: 'QA',
    orgId: fpoOrg._id,
  });

  const publisher = await User.create({
    email: 'publish@nilgirispice.org',
    passwordHash: 'Pub@12345',
    name: 'Kavitha Raman',
    role: 'PUBLISHER',
    orgId: fpoOrg._id,
  });

  const buyerAdmin = await User.create({
    email: 'buyer@globalfoods.com',
    passwordHash: 'Buyer@123',
    name: 'Sarah Chen',
    role: 'BUYER_ADMIN',
    orgId: buyerOrg._id,
  });

  const buyerQa = await User.create({
    email: 'buyerqa@globalfoods.com',
    passwordHash: 'BuyerQA@1',
    name: 'Li Wei',
    role: 'BUYER_QA',
    orgId: buyerOrg._id,
  });

  const buyerProcurement = await User.create({
    email: 'procurement@globalfoods.com',
    passwordHash: 'Proc@123',
    name: 'Raj Patel',
    role: 'BUYER_PROCUREMENT',
    orgId: buyerOrg._id,
  });

  const auditor = await User.create({
    email: 'auditor@globalfoods.com',
    passwordHash: 'Audit@123',
    name: 'James Wright',
    role: 'AUDITOR',
    orgId: buyerOrg._id,
  });

  const euroBuyer = await User.create({
    email: 'info@eurospice.de',
    passwordHash: 'Euro@123',
    name: 'Hans Müller',
    role: 'BUYER_ADMIN',
    orgId: buyerOrg2._id,
  });

  // ═══════════════════════════════════════════════════
  // ── Products (6 products) ──
  // ═══════════════════════════════════════════════════
  const turmeric = await Product.create({
    sku: 'TRM-ORG-500',
    name: 'Organic Turmeric Powder',
    description: 'Single-origin organic turmeric from Nilgiri highlands, curcumin content 4-5%',
    category: 'Spices',
    packFormats: ['500g pouch', '1kg box', '25kg bulk'],
  });

  const pepper = await Product.create({
    sku: 'BPP-ORG-250',
    name: 'Black Pepper Whole',
    description: 'Sun-dried whole black pepper, Malabar grade, piperine 5-7%',
    category: 'Spices',
    packFormats: ['250g jar', '1kg pouch', '50kg bulk'],
  });

  const cardamom = await Product.create({
    sku: 'CDM-GRN-100',
    name: 'Green Cardamom Pods',
    description: 'Premium Alleppey green cardamom, bold 8mm+',
    category: 'Spices',
    packFormats: ['100g tin', '500g pouch', '10kg bulk'],
  });

  const cinnamon = await Product.create({
    sku: 'CIN-CEY-200',
    name: 'Ceylon Cinnamon Sticks',
    description: 'True cinnamon (Cinnamomum verum), hand-rolled quills',
    category: 'Spices',
    packFormats: ['200g box', '1kg pouch', '20kg bulk'],
  });

  const moringa = await Product.create({
    sku: 'MRG-PWD-250',
    name: 'Moringa Leaf Powder',
    description: 'Shade-dried moringa oleifera leaves, stone-ground',
    category: 'Superfoods',
    packFormats: ['250g pouch', '1kg box', '25kg bulk'],
  });

  const honey = await Product.create({
    sku: 'HNY-RAW-500',
    name: 'Raw Forest Honey',
    description: 'Wild multi-flora honey from Western Ghats tribal collectors',
    category: 'Natural Sweeteners',
    packFormats: ['500g jar', '1kg bottle', '30kg drum'],
  });

  // ═══════════════════════════════════════════════════
  // ── Batches (8 batches — mix of statuses) ──
  // ═══════════════════════════════════════════════════
  const batch1 = await Batch.create({
    batchCode: 'NSC-TRM-2026-001',
    productId: turmeric._id,
    originTags: { region: 'Nilgiri', cluster: 'Kotagiri', hub: 'Hub-A3' },
    packDate: new Date('2026-01-28'),
    quantity: 2500,
    unit: 'kg',
    status: 'published',
    traceTimeline: [
      { stage: 'sourced', label: 'Sourced from 42 farmers', date: new Date('2026-01-10'), location: 'Kotagiri cluster', evidenceType: 'collection_record' },
      { stage: 'collected', label: 'Aggregated at hub', date: new Date('2026-01-15'), location: 'Hub-A3 collection center', evidenceType: 'weighment_slip' },
      { stage: 'processed', label: 'Dried & ground', date: new Date('2026-01-20'), location: 'Processing unit, Coonoor', evidenceType: 'process_checklist' },
      { stage: 'tested', label: 'Lab tested & QC passed', date: new Date('2026-01-24'), location: 'NABL lab, Coimbatore', evidenceType: 'lab_report' },
      { stage: 'packed', label: 'Packed & sealed', date: new Date('2026-01-28'), location: 'Pack house, Coonoor', evidenceType: 'packing_log' },
    ],
    createdBy: admin._id,
  });

  const batch2 = await Batch.create({
    batchCode: 'NSC-BPP-2026-002',
    productId: pepper._id,
    originTags: { region: 'Wayanad', cluster: 'Kalpetta', hub: 'Hub-W1' },
    packDate: new Date('2026-02-05'),
    quantity: 1800,
    unit: 'kg',
    status: 'published',
    traceTimeline: [
      { stage: 'sourced', label: 'Harvested from estate farms', date: new Date('2025-12-15'), location: 'Kalpetta cluster', evidenceType: 'harvest_record' },
      { stage: 'collected', label: 'Sorted & graded', date: new Date('2025-12-22'), location: 'Hub-W1 grading yard', evidenceType: 'grade_sheet' },
      { stage: 'processed', label: 'Sun-dried & cleaned', date: new Date('2026-01-08'), location: 'Drying yard, Wayanad', evidenceType: 'drying_log' },
      { stage: 'tested', label: 'SGS lab analysis', date: new Date('2026-01-18'), location: 'SGS lab, Kochi', evidenceType: 'lab_report' },
      { stage: 'packed', label: 'Vacuum sealed', date: new Date('2026-02-05'), location: 'Pack house, Kalpetta', evidenceType: 'packing_log' },
    ],
    createdBy: admin._id,
  });

  const batch3 = await Batch.create({
    batchCode: 'NSC-CDM-2026-003',
    productId: cardamom._id,
    originTags: { region: 'Idukki', cluster: 'Munnar', hub: 'Hub-I2' },
    packDate: new Date('2026-02-10'),
    quantity: 450,
    unit: 'kg',
    status: 'published',
    traceTimeline: [
      { stage: 'sourced', label: 'Hand-picked from 18 estates', date: new Date('2026-01-05'), location: 'Munnar highlands', evidenceType: 'harvest_record' },
      { stage: 'collected', label: 'Graded by size', date: new Date('2026-01-12'), location: 'Hub-I2 sorting yard', evidenceType: 'grade_sheet' },
      { stage: 'processed', label: 'Kiln-dried at 50°C', date: new Date('2026-01-25'), location: 'Drying facility, Kumily', evidenceType: 'drying_log' },
      { stage: 'tested', label: 'Essential oil analysis', date: new Date('2026-02-02'), location: 'Spice Board lab, Kochi', evidenceType: 'lab_report' },
      { stage: 'packed', label: 'Nitrogen-flushed packing', date: new Date('2026-02-10'), location: 'Pack house, Munnar', evidenceType: 'packing_log' },
    ],
    createdBy: admin._id,
  });

  const batch4 = await Batch.create({
    batchCode: 'NSC-CIN-2026-004',
    productId: cinnamon._id,
    originTags: { region: 'Nilgiri', cluster: 'Ooty', hub: 'Hub-A1' },
    packDate: new Date('2026-02-14'),
    quantity: 600,
    unit: 'kg',
    status: 'ready',
    traceTimeline: [
      { stage: 'sourced', label: 'Bark harvested', date: new Date('2026-01-20'), location: 'Ooty plantations', evidenceType: 'harvest_record' },
      { stage: 'collected', label: 'Quills rolled & dried', date: new Date('2026-01-28'), location: 'Hub-A1 processing shed', evidenceType: 'process_checklist' },
      { stage: 'processed', label: 'Polished & graded', date: new Date('2026-02-05'), location: 'Processing unit, Ooty', evidenceType: 'grade_sheet' },
      { stage: 'packed', label: 'Packed in corrugated boxes', date: new Date('2026-02-14'), location: 'Pack house, Coonoor', evidenceType: 'packing_log' },
    ],
    createdBy: admin._id,
  });

  const batch5 = await Batch.create({
    batchCode: 'NSC-MRG-2026-005',
    productId: moringa._id,
    originTags: { region: 'Coimbatore', cluster: 'Pollachi', hub: 'Hub-C1' },
    packDate: new Date('2026-01-18'),
    quantity: 3200,
    unit: 'kg',
    status: 'published',
    traceTimeline: [
      { stage: 'sourced', label: 'Leaves harvested from 65 farms', date: new Date('2025-12-20'), location: 'Pollachi cluster', evidenceType: 'collection_record' },
      { stage: 'collected', label: 'Washed & sorted', date: new Date('2025-12-25'), location: 'Hub-C1 wash station', evidenceType: 'process_checklist' },
      { stage: 'processed', label: 'Shade-dried & stone-ground', date: new Date('2026-01-05'), location: 'Drying shed, Pollachi', evidenceType: 'drying_log' },
      { stage: 'tested', label: 'Nutritional & micro analysis', date: new Date('2026-01-12'), location: 'FSSAI lab, Coimbatore', evidenceType: 'lab_report' },
      { stage: 'packed', label: 'Sealed in foil pouches', date: new Date('2026-01-18'), location: 'Pack house, Pollachi', evidenceType: 'packing_log' },
    ],
    createdBy: admin._id,
  });

  const batch6 = await Batch.create({
    batchCode: 'NSC-HNY-2026-006',
    productId: honey._id,
    originTags: { region: 'Nilgiri', cluster: 'Gudalur', hub: 'Hub-G1' },
    packDate: new Date('2026-02-12'),
    quantity: 800,
    unit: 'kg',
    status: 'draft',
    traceTimeline: [
      { stage: 'sourced', label: 'Collected by tribal beekeepers', date: new Date('2026-01-15'), location: 'Gudalur forest range', evidenceType: 'collection_record' },
      { stage: 'collected', label: 'Filtered & pooled', date: new Date('2026-01-22'), location: 'Hub-G1 collection point', evidenceType: 'weighment_slip' },
    ],
    createdBy: admin._id,
  });

  const batch7 = await Batch.create({
    batchCode: 'NSC-TRM-2026-007',
    productId: turmeric._id,
    originTags: { region: 'Erode', cluster: 'Bhavani', hub: 'Hub-E1' },
    packDate: new Date('2026-02-15'),
    quantity: 5000,
    unit: 'kg',
    status: 'published',
    traceTimeline: [
      { stage: 'sourced', label: 'Sourced from 85 farmers', date: new Date('2026-01-02'), location: 'Bhavani cluster', evidenceType: 'collection_record' },
      { stage: 'collected', label: 'Weighed & aggregated', date: new Date('2026-01-08'), location: 'Hub-E1 collection center', evidenceType: 'weighment_slip' },
      { stage: 'processed', label: 'Boiled, dried & polished', date: new Date('2026-01-18'), location: 'Erode processing plant', evidenceType: 'process_checklist' },
      { stage: 'tested', label: 'Full panel lab testing', date: new Date('2026-02-01'), location: 'NABL lab, Erode', evidenceType: 'lab_report' },
      { stage: 'packed', label: 'Bulk packed — 25kg bags', date: new Date('2026-02-15'), location: 'Erode warehouse', evidenceType: 'packing_log' },
    ],
    createdBy: admin._id,
  });

  const batch8 = await Batch.create({
    batchCode: 'NSC-BPP-2026-008',
    productId: pepper._id,
    originTags: { region: 'Coorg', cluster: 'Madikeri', hub: 'Hub-K1' },
    packDate: new Date('2026-02-08'),
    quantity: 1200,
    unit: 'kg',
    status: 'archived',
    traceTimeline: [
      { stage: 'sourced', label: 'Estate harvest', date: new Date('2025-11-20'), location: 'Madikeri estates', evidenceType: 'harvest_record' },
      { stage: 'collected', label: 'Sorted & cleaned', date: new Date('2025-12-01'), location: 'Hub-K1 yard', evidenceType: 'grade_sheet' },
      { stage: 'processed', label: 'Sun-dried', date: new Date('2025-12-15'), location: 'Drying yard, Coorg', evidenceType: 'drying_log' },
      { stage: 'packed', label: 'Sealed', date: new Date('2026-02-08'), location: 'Pack house, Madikeri', evidenceType: 'packing_log' },
    ],
    createdBy: admin._id,
  });

  // ═══════════════════════════════════════════════════
  // ── Batch Versions (public pages) ──
  // ═══════════════════════════════════════════════════
  const version1 = await BatchVersion.create({
    batchId: batch1._id,
    publicToken: 'nsc2026trm001pub',
    visibilityConfig: { showLabResults: true, showCertificates: true, showProcessProof: true, showTimeline: true },
    publicSummary: {
      headline: 'Single-origin organic turmeric with verified lab testing and full traceability',
      trustChips: [
        { label: 'Lab Tested', icon: 'flask', active: true },
        { label: 'Fully Traceable', icon: 'timeline', active: true },
        { label: 'Docs Available', icon: 'file', active: true },
      ],
    },
    createdBy: admin._id,
    isActive: true,
  });

  const version2 = await BatchVersion.create({
    batchId: batch2._id,
    publicToken: 'nsc2026bpp002pub',
    visibilityConfig: { showLabResults: true, showCertificates: true, showProcessProof: true, showTimeline: true },
    publicSummary: {
      headline: 'Premium Malabar black pepper — sun-dried, graded, and fully documented',
      trustChips: [
        { label: 'Lab Tested', icon: 'flask', active: true },
        { label: 'Fully Traceable', icon: 'timeline', active: true },
        { label: 'Docs Available', icon: 'file', active: true },
      ],
    },
    createdBy: admin._id,
    isActive: true,
  });

  const version3 = await BatchVersion.create({
    batchId: batch3._id,
    publicToken: 'nsc2026cdm003pub',
    visibilityConfig: { showLabResults: true, showCertificates: true, showProcessProof: true, showTimeline: true },
    publicSummary: {
      headline: 'Bold green cardamom from Idukki — hand-picked, kiln-dried, essayed',
      trustChips: [
        { label: 'Lab Tested', icon: 'flask', active: true },
        { label: 'Single Origin', icon: 'map', active: true },
        { label: 'Fully Traceable', icon: 'timeline', active: true },
      ],
    },
    createdBy: admin._id,
    isActive: true,
  });

  const version5 = await BatchVersion.create({
    batchId: batch5._id,
    publicToken: 'nsc2026mrg005pub',
    visibilityConfig: { showLabResults: true, showCertificates: true, showProcessProof: true, showTimeline: true },
    publicSummary: {
      headline: 'Nutrient-rich moringa powder — shade-dried, lab-verified, 100% natural',
      trustChips: [
        { label: 'Nutritional Profile', icon: 'flask', active: true },
        { label: 'Fully Traceable', icon: 'timeline', active: true },
        { label: 'Pesticide-Free', icon: 'shield', active: true },
      ],
    },
    createdBy: admin._id,
    isActive: true,
  });

  const version7 = await BatchVersion.create({
    batchId: batch7._id,
    publicToken: 'nsc2026trm007pub',
    visibilityConfig: { showLabResults: true, showCertificates: true, showProcessProof: true, showTimeline: true },
    publicSummary: {
      headline: 'Erode turmeric — premium finger, high curcumin, bulk-ready',
      trustChips: [
        { label: 'Lab Tested', icon: 'flask', active: true },
        { label: 'High Curcumin', icon: 'star', active: true },
        { label: 'Docs Available', icon: 'file', active: true },
      ],
    },
    createdBy: admin._id,
    isActive: true,
  });

  batch1.latestPublishedVersionId = version1._id;
  batch2.latestPublishedVersionId = version2._id;
  batch3.latestPublishedVersionId = version3._id;
  batch5.latestPublishedVersionId = version5._id;
  batch7.latestPublishedVersionId = version7._id;
  await Promise.all([batch1.save(), batch2.save(), batch3.save(), batch5.save(), batch7.save()]);

  // ═══════════════════════════════════════════════════
  // ── Documents (comprehensive across all batches) ──
  // ═══════════════════════════════════════════════════
  await Document.create([
    // ── Batch 1: Turmeric ──
    {
      batchId: batch1._id, docType: 'lab_report', visibility: 'public',
      fileKey: 'demo_lab_report_turmeric.pdf', title: 'Microbiological & Heavy Metal Analysis',
      issuer: 'National Food Testing Laboratory', validFrom: new Date('2026-01-22'), validTo: new Date('2026-07-22'),
      labMetrics: [
        { name: 'Curcumin Content', value: '4.8', unit: '%', status: 'pass' },
        { name: 'Lead (Pb)', value: '<0.1', unit: 'ppm', status: 'pass' },
        { name: 'Arsenic (As)', value: '<0.05', unit: 'ppm', status: 'pass' },
        { name: 'Total Plate Count', value: '850', unit: 'CFU/g', status: 'pass' },
        { name: 'Moisture', value: '8.2', unit: '%', status: 'pass' },
      ],
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
    {
      batchId: batch1._id, docType: 'lab_report', visibility: 'buyer',
      fileKey: 'demo_pesticide_turmeric.pdf', title: 'Pesticide Residue Analysis (MRL Panel)',
      issuer: 'Eurofins India Pvt Ltd', validFrom: new Date('2026-01-25'), validTo: new Date('2026-07-25'),
      labMetrics: [
        { name: 'Glyphosate', value: 'ND', unit: 'mg/kg', status: 'pass' },
        { name: 'Chlorpyrifos', value: '<0.01', unit: 'mg/kg', status: 'pass' },
        { name: 'DDT', value: 'ND', unit: 'mg/kg', status: 'pass' },
        { name: 'Ethylene Oxide', value: 'ND', unit: 'mg/kg', status: 'pass' },
      ],
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
    {
      batchId: batch1._id, docType: 'certificate', visibility: 'public',
      fileKey: 'demo_organic_cert.pdf', title: 'Organic Certification — NPOP',
      issuer: 'India Organic Certification Agency', validFrom: new Date('2025-04-01'), validTo: new Date('2026-03-31'),
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
    {
      batchId: batch1._id, docType: 'certificate', visibility: 'buyer',
      fileKey: 'demo_fssai_license.pdf', title: 'FSSAI License',
      issuer: 'FSSAI', validFrom: new Date('2024-06-01'), validTo: new Date('2029-05-31'),
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
    {
      batchId: batch1._id, docType: 'certificate', visibility: 'public',
      fileKey: 'demo_fair_trade.pdf', title: 'Fair Trade Certification',
      issuer: 'Fairtrade International', validFrom: new Date('2025-01-01'), validTo: new Date('2026-12-31'),
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
    {
      batchId: batch1._id, docType: 'process_proof', visibility: 'public',
      fileKey: 'demo_drying_check.jpg', title: 'Drying & Storage Temperature Check',
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
    {
      batchId: batch1._id, docType: 'process_proof', visibility: 'public',
      fileKey: 'demo_weighment.jpg', title: 'Weighment at Hub-A3 (timestamped)',
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },

    // ── Batch 2: Black Pepper ──
    {
      batchId: batch2._id, docType: 'lab_report', visibility: 'public',
      fileKey: 'demo_lab_report_pepper.pdf', title: 'Piperine Content & Microbiological Analysis',
      issuer: 'SGS India Pvt Ltd', validFrom: new Date('2026-01-12'), validTo: new Date('2026-07-12'),
      labMetrics: [
        { name: 'Piperine Content', value: '6.2', unit: '%', status: 'pass' },
        { name: 'Moisture', value: '10.1', unit: '%', status: 'pass' },
        { name: 'Total Ash', value: '4.5', unit: '%', status: 'pass' },
        { name: 'E. coli', value: 'Absent', unit: '', status: 'pass' },
        { name: 'Aflatoxin B1', value: '<2', unit: 'µg/kg', status: 'pass' },
      ],
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
    {
      batchId: batch2._id, docType: 'certificate', visibility: 'public',
      fileKey: 'demo_spice_board_cert.pdf', title: 'Spice Board Export Certificate',
      issuer: 'Spice Board India', validFrom: new Date('2025-07-01'), validTo: new Date('2026-06-30'),
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
    {
      batchId: batch2._id, docType: 'process_proof', visibility: 'public',
      fileKey: 'demo_sun_drying.jpg', title: 'Sun-drying Yard Photo (GPS-tagged)',
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
    {
      batchId: batch2._id, docType: 'process_proof', visibility: 'buyer',
      fileKey: 'demo_grading_video.mp4', title: 'Grading Process Video',
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },

    // ── Batch 3: Cardamom ──
    {
      batchId: batch3._id, docType: 'lab_report', visibility: 'public',
      fileKey: 'demo_lab_cardamom.pdf', title: 'Essential Oil & Volatiles Analysis',
      issuer: 'Spice Board Lab, Kochi', validFrom: new Date('2026-02-01'), validTo: new Date('2026-08-01'),
      labMetrics: [
        { name: 'Essential Oil', value: '7.8', unit: '%', status: 'pass' },
        { name: '1,8-Cineole', value: '32.4', unit: '%', status: 'pass' },
        { name: 'Alpha-Terpinyl Acetate', value: '38.1', unit: '%', status: 'pass' },
        { name: 'Moisture', value: '9.0', unit: '%', status: 'pass' },
        { name: 'Total Ash', value: '5.2', unit: '%', status: 'pass' },
      ],
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
    {
      batchId: batch3._id, docType: 'certificate', visibility: 'public',
      fileKey: 'demo_geo_indication.pdf', title: 'GI Tag — Idukki Cardamom',
      issuer: 'Geographical Indications Registry', validFrom: new Date('2024-09-01'), validTo: new Date('2034-08-31'),
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
    {
      batchId: batch3._id, docType: 'process_proof', visibility: 'public',
      fileKey: 'demo_cardamom_kiln.jpg', title: 'Kiln Drying Setup Photo',
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },

    // ── Batch 4: Cinnamon (pending docs for "ready" status) ──
    {
      batchId: batch4._id, docType: 'lab_report', visibility: 'public',
      fileKey: 'demo_lab_cinnamon.pdf', title: 'Coumarin & Cinnamaldehyde Test',
      issuer: 'TÜV SUD South Asia', validFrom: new Date('2026-02-08'), validTo: new Date('2026-08-08'),
      labMetrics: [
        { name: 'Coumarin', value: '0.008', unit: '%', status: 'pass' },
        { name: 'Cinnamaldehyde', value: '55.2', unit: '%', status: 'pass' },
        { name: 'Moisture', value: '11.0', unit: '%', status: 'pass' },
      ],
      status: 'pending_review', uploadedBy: qa._id,
    },
    {
      batchId: batch4._id, docType: 'certificate', visibility: 'buyer',
      fileKey: 'demo_cinnamon_phyto.pdf', title: 'Phytosanitary Certificate',
      issuer: 'Plant Quarantine Dept', validFrom: new Date('2026-02-10'), validTo: new Date('2026-05-10'),
      status: 'pending_review', uploadedBy: qa._id,
    },

    // ── Batch 5: Moringa ──
    {
      batchId: batch5._id, docType: 'lab_report', visibility: 'public',
      fileKey: 'demo_lab_moringa.pdf', title: 'Nutritional & Microbiological Panel',
      issuer: 'FSSAI Accredited Lab, Coimbatore', validFrom: new Date('2026-01-10'), validTo: new Date('2026-07-10'),
      labMetrics: [
        { name: 'Protein', value: '27.1', unit: 'g/100g', status: 'pass' },
        { name: 'Iron', value: '28.2', unit: 'mg/100g', status: 'pass' },
        { name: 'Calcium', value: '2003', unit: 'mg/100g', status: 'pass' },
        { name: 'Vitamin A', value: '18.9', unit: 'mg/100g', status: 'pass' },
        { name: 'Total Plate Count', value: '420', unit: 'CFU/g', status: 'pass' },
        { name: 'Moisture', value: '5.8', unit: '%', status: 'pass' },
      ],
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
    {
      batchId: batch5._id, docType: 'certificate', visibility: 'public',
      fileKey: 'demo_moringa_organic.pdf', title: 'Organic Certification — USDA NOP',
      issuer: 'Control Union Certifications', validFrom: new Date('2025-06-01'), validTo: new Date('2026-05-31'),
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
    {
      batchId: batch5._id, docType: 'process_proof', visibility: 'public',
      fileKey: 'demo_moringa_drying.jpg', title: 'Shade Drying Facility',
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },

    // ── Batch 7: Erode Turmeric ──
    {
      batchId: batch7._id, docType: 'lab_report', visibility: 'public',
      fileKey: 'demo_lab_erode_turmeric.pdf', title: 'Full Panel — Curcumin, Heavy Metals, Micro',
      issuer: 'NABL Lab, Erode', validFrom: new Date('2026-02-01'), validTo: new Date('2026-08-01'),
      labMetrics: [
        { name: 'Curcumin Content', value: '5.2', unit: '%', status: 'pass' },
        { name: 'Lead (Pb)', value: '<0.08', unit: 'ppm', status: 'pass' },
        { name: 'Cadmium (Cd)', value: '<0.02', unit: 'ppm', status: 'pass' },
        { name: 'Aflatoxin Total', value: '<4', unit: 'µg/kg', status: 'pass' },
        { name: 'Total Plate Count', value: '1200', unit: 'CFU/g', status: 'pass' },
        { name: 'Moisture', value: '7.9', unit: '%', status: 'pass' },
      ],
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
    {
      batchId: batch7._id, docType: 'lab_report', visibility: 'buyer',
      fileKey: 'demo_erode_pesticide.pdf', title: 'EU MRL Pesticide Residue Panel',
      issuer: 'Eurofins India', validFrom: new Date('2026-02-05'), validTo: new Date('2026-08-05'),
      labMetrics: [
        { name: 'Glyphosate', value: 'ND', unit: 'mg/kg', status: 'pass' },
        { name: 'Carbendazim', value: '<0.01', unit: 'mg/kg', status: 'pass' },
        { name: 'Ethylene Oxide', value: 'ND', unit: 'mg/kg', status: 'pass' },
        { name: 'Tricyclazole', value: 'ND', unit: 'mg/kg', status: 'pass' },
      ],
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
    {
      batchId: batch7._id, docType: 'certificate', visibility: 'public',
      fileKey: 'demo_erode_organic.pdf', title: 'Organic Certification — EU Compliant',
      issuer: 'OneCert International', validFrom: new Date('2025-08-01'), validTo: new Date('2026-07-31'),
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
    {
      batchId: batch7._id, docType: 'process_proof', visibility: 'public',
      fileKey: 'demo_erode_factory.jpg', title: 'Processing Plant — HACCP Compliant Setup',
      status: 'approved', uploadedBy: qa._id, approvedBy: admin._id,
    },
  ]);

  // ═══════════════════════════════════════════════════
  // ── Access Grants ──
  // ═══════════════════════════════════════════════════
  const allPublishedBatches = [batch1, batch2, batch3, batch5, batch7];

  // GlobalFoods gets access to all published batches
  for (const b of allPublishedBatches) {
    await AccessGrant.create({
      buyerOrgId: buyerOrg._id,
      batchId: b._id,
      rolesAllowed: ['BUYER_QA', 'BUYER_PROCUREMENT', 'AUDITOR'],
      expiresAt: new Date('2026-08-31'),
      createdBy: admin._id,
    });
  }

  // EuroSpice gets access to turmeric & moringa batches only
  for (const b of [batch1, batch5, batch7]) {
    await AccessGrant.create({
      buyerOrgId: buyerOrg2._id,
      batchId: b._id,
      rolesAllowed: ['BUYER_QA', 'BUYER_PROCUREMENT'],
      expiresAt: new Date('2026-06-30'),
      createdBy: admin._id,
    });
  }

  // One revoked grant (for demo)
  await AccessGrant.create({
    buyerOrgId: buyerOrg2._id,
    batchId: batch2._id,
    rolesAllowed: ['BUYER_QA'],
    expiresAt: new Date('2026-04-30'),
    createdBy: admin._id,
    revoked: true,
  });

  // One expired grant (for demo)
  await AccessGrant.create({
    buyerOrgId: buyerOrg._id,
    batchId: batch8._id,
    rolesAllowed: ['BUYER_QA', 'AUDITOR'],
    expiresAt: new Date('2026-01-15'), // already expired
    createdBy: admin._id,
  });

  // Test org gets access to everything
  for (const b of [batch1, batch2, batch3, batch4, batch5, batch7]) {
    await AccessGrant.create({
      buyerOrgId: testOrg._id,
      batchId: b._id,
      rolesAllowed: ['BUYER_QA', 'BUYER_PROCUREMENT', 'AUDITOR'],
      expiresAt: new Date('2027-12-31'),
      createdBy: testUser._id,
    });
  }

  // ═══════════════════════════════════════════════════
  // ── Audit Events (rich history for audit log page) ──
  // ═══════════════════════════════════════════════════
  const auditEntries = [];
  const now = new Date();

  // Helper: random date within last N days
  const daysAgo = (d) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000 + Math.random() * 8 * 60 * 60 * 1000);

  // Admin actions — batch creation
  auditEntries.push(
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'batch', entityId: batch1._id, action: 'created', metadata: { batchCode: 'NSC-TRM-2026-001' }, createdAt: daysAgo(30) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'batch', entityId: batch2._id, action: 'created', metadata: { batchCode: 'NSC-BPP-2026-002' }, createdAt: daysAgo(28) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'batch', entityId: batch3._id, action: 'created', metadata: { batchCode: 'NSC-CDM-2026-003' }, createdAt: daysAgo(25) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'batch', entityId: batch5._id, action: 'created', metadata: { batchCode: 'NSC-MRG-2026-005' }, createdAt: daysAgo(22) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'batch', entityId: batch7._id, action: 'created', metadata: { batchCode: 'NSC-TRM-2026-007' }, createdAt: daysAgo(18) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'batch', entityId: batch4._id, action: 'created', metadata: { batchCode: 'NSC-CIN-2026-004' }, createdAt: daysAgo(15) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'batch', entityId: batch6._id, action: 'created', metadata: { batchCode: 'NSC-HNY-2026-006' }, createdAt: daysAgo(12) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'batch', entityId: batch8._id, action: 'created', metadata: { batchCode: 'NSC-BPP-2026-008' }, createdAt: daysAgo(35) },
  );

  // QA document uploads & approvals
  auditEntries.push(
    { actorUserId: qa._id, actorOrgId: fpoOrg._id, entityType: 'document', entityId: batch1._id, action: 'created', metadata: { title: 'Lab Report — Turmeric' }, createdAt: daysAgo(27) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'document', entityId: batch1._id, action: 'approved', metadata: { title: 'Lab Report — Turmeric' }, createdAt: daysAgo(26) },
    { actorUserId: qa._id, actorOrgId: fpoOrg._id, entityType: 'document', entityId: batch1._id, action: 'created', metadata: { title: 'Pesticide Residue Panel' }, createdAt: daysAgo(26) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'document', entityId: batch1._id, action: 'approved', metadata: { title: 'Pesticide Residue Panel' }, createdAt: daysAgo(25) },
    { actorUserId: qa._id, actorOrgId: fpoOrg._id, entityType: 'document', entityId: batch1._id, action: 'created', metadata: { title: 'Organic Cert — NPOP' }, createdAt: daysAgo(26) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'document', entityId: batch1._id, action: 'approved', metadata: { title: 'Organic Cert — NPOP' }, createdAt: daysAgo(25) },
    { actorUserId: qa._id, actorOrgId: fpoOrg._id, entityType: 'document', entityId: batch2._id, action: 'created', metadata: { title: 'Lab Report — Pepper' }, createdAt: daysAgo(24) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'document', entityId: batch2._id, action: 'approved', metadata: { title: 'Lab Report — Pepper' }, createdAt: daysAgo(23) },
    { actorUserId: qa._id, actorOrgId: fpoOrg._id, entityType: 'document', entityId: batch3._id, action: 'created', metadata: { title: 'Lab Report — Cardamom' }, createdAt: daysAgo(20) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'document', entityId: batch3._id, action: 'approved', metadata: { title: 'Lab Report — Cardamom' }, createdAt: daysAgo(19) },
    { actorUserId: qa._id, actorOrgId: fpoOrg._id, entityType: 'document', entityId: batch5._id, action: 'created', metadata: { title: 'Lab Report — Moringa' }, createdAt: daysAgo(18) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'document', entityId: batch5._id, action: 'approved', metadata: { title: 'Lab Report — Moringa' }, createdAt: daysAgo(17) },
    { actorUserId: qa._id, actorOrgId: fpoOrg._id, entityType: 'document', entityId: batch7._id, action: 'created', metadata: { title: 'Lab Report — Erode Turmeric' }, createdAt: daysAgo(14) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'document', entityId: batch7._id, action: 'approved', metadata: { title: 'Lab Report — Erode Turmeric' }, createdAt: daysAgo(13) },
    { actorUserId: qa._id, actorOrgId: fpoOrg._id, entityType: 'document', entityId: batch4._id, action: 'created', metadata: { title: 'Lab Report — Cinnamon (pending)' }, createdAt: daysAgo(10) },
  );

  // Batch publish events
  auditEntries.push(
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'batch_version', entityId: version1._id, action: 'published', metadata: { batchCode: 'NSC-TRM-2026-001' }, createdAt: daysAgo(24) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'batch_version', entityId: version2._id, action: 'published', metadata: { batchCode: 'NSC-BPP-2026-002' }, createdAt: daysAgo(20) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'batch_version', entityId: version3._id, action: 'published', metadata: { batchCode: 'NSC-CDM-2026-003' }, createdAt: daysAgo(16) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'batch_version', entityId: version5._id, action: 'published', metadata: { batchCode: 'NSC-MRG-2026-005' }, createdAt: daysAgo(14) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'batch_version', entityId: version7._id, action: 'published', metadata: { batchCode: 'NSC-TRM-2026-007' }, createdAt: daysAgo(10) },
  );

  // Access grant events
  auditEntries.push(
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'access_grant', entityId: batch1._id, action: 'created', metadata: { buyer: 'GlobalFoods Trading Ltd' }, createdAt: daysAgo(22) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'access_grant', entityId: batch2._id, action: 'created', metadata: { buyer: 'GlobalFoods Trading Ltd' }, createdAt: daysAgo(20) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'access_grant', entityId: batch3._id, action: 'created', metadata: { buyer: 'GlobalFoods Trading Ltd' }, createdAt: daysAgo(16) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'access_grant', entityId: batch1._id, action: 'created', metadata: { buyer: 'EuroSpice GmbH' }, createdAt: daysAgo(15) },
    { actorUserId: admin._id, actorOrgId: fpoOrg._id, entityType: 'access_grant', entityId: batch2._id, action: 'revoked', metadata: { buyer: 'EuroSpice GmbH' }, createdAt: daysAgo(8) },
  );

  // Buyer view & download events
  auditEntries.push(
    { actorUserId: buyerAdmin._id, actorOrgId: buyerOrg._id, entityType: 'batch', entityId: batch1._id, action: 'viewed', metadata: {}, createdAt: daysAgo(19) },
    { actorUserId: buyerQa._id, actorOrgId: buyerOrg._id, entityType: 'batch', entityId: batch1._id, action: 'viewed', metadata: {}, createdAt: daysAgo(18) },
    { actorUserId: buyerQa._id, actorOrgId: buyerOrg._id, entityType: 'batch', entityId: batch1._id, action: 'downloaded', metadata: { type: 'audit_pack' }, createdAt: daysAgo(17) },
    { actorUserId: auditor._id, actorOrgId: buyerOrg._id, entityType: 'batch', entityId: batch1._id, action: 'viewed', metadata: {}, createdAt: daysAgo(15) },
    { actorUserId: auditor._id, actorOrgId: buyerOrg._id, entityType: 'batch', entityId: batch2._id, action: 'viewed', metadata: {}, createdAt: daysAgo(14) },
    { actorUserId: buyerProcurement._id, actorOrgId: buyerOrg._id, entityType: 'batch', entityId: batch2._id, action: 'viewed', metadata: {}, createdAt: daysAgo(13) },
    { actorUserId: buyerProcurement._id, actorOrgId: buyerOrg._id, entityType: 'batch', entityId: batch3._id, action: 'viewed', metadata: {}, createdAt: daysAgo(10) },
    { actorUserId: euroBuyer._id, actorOrgId: buyerOrg2._id, entityType: 'batch', entityId: batch1._id, action: 'viewed', metadata: {}, createdAt: daysAgo(12) },
    { actorUserId: euroBuyer._id, actorOrgId: buyerOrg2._id, entityType: 'batch', entityId: batch5._id, action: 'viewed', metadata: {}, createdAt: daysAgo(9) },
    { actorUserId: euroBuyer._id, actorOrgId: buyerOrg2._id, entityType: 'batch', entityId: batch7._id, action: 'downloaded', metadata: { type: 'audit_pack' }, createdAt: daysAgo(7) },
    { actorUserId: buyerQa._id, actorOrgId: buyerOrg._id, entityType: 'batch', entityId: batch5._id, action: 'downloaded', metadata: { type: 'audit_pack' }, createdAt: daysAgo(5) },
    { actorUserId: buyerAdmin._id, actorOrgId: buyerOrg._id, entityType: 'batch', entityId: batch7._id, action: 'viewed', metadata: {}, createdAt: daysAgo(3) },
    { actorUserId: auditor._id, actorOrgId: buyerOrg._id, entityType: 'batch', entityId: batch7._id, action: 'viewed', metadata: {}, createdAt: daysAgo(2) },
    { actorUserId: buyerProcurement._id, actorOrgId: buyerOrg._id, entityType: 'batch', entityId: batch7._id, action: 'downloaded', metadata: { type: 'audit_pack' }, createdAt: daysAgo(1) },
  );

  // Insert all audit events
  await AuditEvent.insertMany(auditEntries);

  // ═══════════════════════════════════════════════════
  // ── QR Scan Analytics (public_scan events over 30 days) ──
  // ═══════════════════════════════════════════════════
  const scanEvents = [];
  const batchesForScans = [
    { id: batch1._id, baseScans: 12, trend: 1.3 },
    { id: batch2._id, baseScans: 8, trend: 1.1 },
    { id: batch3._id, baseScans: 5, trend: 1.5 },
    { id: batch5._id, baseScans: 15, trend: 1.0 },
    { id: batch7._id, baseScans: 10, trend: 1.8 },
  ];

  for (let day = 30; day >= 0; day--) {
    for (const b of batchesForScans) {
      const date = new Date(now.getTime() - day * 24 * 60 * 60 * 1000);
      const dayOfWeek = date.getDay();
      const weekendFactor = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.4 : 1.0;
      const recencyFactor = 1 + (30 - day) * 0.03 * (b.trend - 0.8);
      const scanCount = Math.round(
        (b.baseScans * weekendFactor * recencyFactor) * (0.5 + Math.random())
      );

      for (let s = 0; s < scanCount; s++) {
        const scanTime = new Date(date.getTime() + Math.random() * 20 * 60 * 60 * 1000);
        scanEvents.push({
          entityType: 'batch',
          entityId: b.id,
          action: 'viewed',
          metadata: { source: 'public_scan', userAgent: 'Mozilla/5.0', ip: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}` },
          createdAt: scanTime,
        });
      }
    }
  }
  // Insert in chunks
  for (let i = 0; i < scanEvents.length; i += 500) {
    await AuditEvent.insertMany(scanEvents.slice(i, i + 500));
  }

  // ═══════════════════════════════════════════════════
  // ── Messages (conversation threads on batches) ──
  // ═══════════════════════════════════════════════════
  const msgData = [
    // Thread on Batch 1 (Turmeric)
    { threadId: `batch_${batch1._id}`, batchId: batch1._id, senderId: buyerQa._id, senderOrgId: buyerOrg._id,
      body: 'Hi — we noticed the lab report lists Total Plate Count at 850 CFU/g. Can you confirm this was tested on the final packed lot or bulk pre-packaging?', createdAt: daysAgo(16) },
    { threadId: `batch_${batch1._id}`, batchId: batch1._id, senderId: qa._id, senderOrgId: fpoOrg._id,
      body: 'Good question. The TPC test was run on the final packed 25kg sample. We can share the chain-of-custody form if needed.', createdAt: daysAgo(15) },
    { threadId: `batch_${batch1._id}`, batchId: batch1._id, senderId: buyerQa._id, senderOrgId: buyerOrg._id,
      body: 'That would be helpful. Also, is there a pesticide residue panel available? Our EU buyer requires the full MRL panel.', createdAt: daysAgo(15) },
    { threadId: `batch_${batch1._id}`, batchId: batch1._id, senderId: qa._id, senderOrgId: fpoOrg._id,
      body: 'Yes — the Eurofins MRL panel is already uploaded under buyer-only documents. All 450+ pesticides tested, all ND or below LOQ.', createdAt: daysAgo(14) },
    { threadId: `batch_${batch1._id}`, batchId: batch1._id, senderId: buyerProcurement._id, senderOrgId: buyerOrg._id,
      body: 'We\'re interested in 500kg for a trial shipment. What\'s the FOB pricing for this lot? Can you hold stock for 2 weeks?', createdAt: daysAgo(10) },
    { threadId: `batch_${batch1._id}`, batchId: batch1._id, senderId: admin._id, senderOrgId: fpoOrg._id,
      body: 'Absolutely. I\'ll prepare a formal quotation and share it by tomorrow. We can hold up to 1000kg for 15 days.', createdAt: daysAgo(9) },

    // Thread on Batch 3 (Cardamom)
    { threadId: `batch_${batch3._id}`, batchId: batch3._id, senderId: buyerAdmin._id, senderOrgId: buyerOrg._id,
      body: 'The GI tag certification for Idukki Cardamom is very interesting. Can this be used for retail branding in our markets?', createdAt: daysAgo(8) },
    { threadId: `batch_${batch3._id}`, batchId: batch3._id, senderId: admin._id, senderOrgId: fpoOrg._id,
      body: 'Yes, the GI tag can be referenced on packaging as long as our FPO is listed as the certified producer. Happy to discuss co-branding.', createdAt: daysAgo(7) },
    { threadId: `batch_${batch3._id}`, batchId: batch3._id, senderId: buyerAdmin._id, senderOrgId: buyerOrg._id,
      body: 'Excellent. Please send us your minimum order quantity and lead time for bold 8mm+ grade.', createdAt: daysAgo(6) },

    // Thread on Batch 7 (Erode Turmeric)
    { threadId: `batch_${batch7._id}`, batchId: batch7._id, senderId: euroBuyer._id, senderOrgId: buyerOrg2._id,
      body: 'We are looking at the Erode turmeric lot. The curcumin at 5.2% is very good. Is this batch EU-organic compliant?', createdAt: daysAgo(6) },
    { threadId: `batch_${batch7._id}`, batchId: batch7._id, senderId: admin._id, senderOrgId: fpoOrg._id,
      body: 'Yes, the EU organic cert from OneCert is uploaded. We also have the Eurofins EU-MRL pesticide panel as a buyer document.', createdAt: daysAgo(5) },
    { threadId: `batch_${batch7._id}`, batchId: batch7._id, senderId: euroBuyer._id, senderOrgId: buyerOrg2._id,
      body: 'Perfect. We would like to request a 2kg sample shipped to our Hamburg warehouse for internal QC. Can you arrange?', createdAt: daysAgo(4) },
    { threadId: `batch_${batch7._id}`, batchId: batch7._id, senderId: admin._id, senderOrgId: fpoOrg._id,
      body: 'Sample request noted. We\'ll ship within 3 business days via DHL Express with all documents included. Shipping cost will be on us for this one.', createdAt: daysAgo(3) },

    // Thread on Batch 5 (Moringa)
    { threadId: `batch_${batch5._id}`, batchId: batch5._id, senderId: buyerQa._id, senderOrgId: buyerOrg._id,
      body: 'The protein content at 27.1g is impressive. What drying temperature do you use? We need to ensure enzyme activity is preserved.', createdAt: daysAgo(4) },
    { threadId: `batch_${batch5._id}`, batchId: batch5._id, senderId: qa._id, senderOrgId: fpoOrg._id,
      body: 'We use shade drying below 42°C to preserve nutrients and enzyme activity. No heat treatment is applied at any stage.', createdAt: daysAgo(3) },
  ];
  await Message.insertMany(msgData);

  // ═══════════════════════════════════════════════════
  // ── Buyer Requests (RFQs and Sample requests) ──
  // ═══════════════════════════════════════════════════
  await BuyerRequest.create([
    {
      buyerOrgId: buyerOrg._id, userId: buyerProcurement._id, type: 'rfq',
      payload: {
        productId: turmeric._id, moq: 500,
        deliveryLocation: 'Singapore', targetTimeline: '4-6 weeks',
        notes: 'Need FOB pricing for 500kg trial. EU-MRL compliance confirmation required.',
      },
      status: 'reviewed',
    },
    {
      buyerOrgId: buyerOrg._id, userId: buyerAdmin._id, type: 'rfq',
      payload: {
        productId: cardamom._id, moq: 200,
        deliveryLocation: 'Dubai, UAE', targetTimeline: '3-4 weeks',
        notes: 'Bold 8mm+ grade only. Seeking annual supply contract terms.',
      },
      status: 'pending',
    },
    {
      buyerOrgId: buyerOrg2._id, userId: euroBuyer._id, type: 'sample',
      payload: {
        productId: turmeric._id, moq: 2,
        deliveryLocation: 'Hamburg, Germany', targetTimeline: 'ASAP',
        notes: 'Sample request for Erode turmeric lot NSC-TRM-2026-007. Need 2kg for internal QC panel.',
      },
      status: 'accepted',
    },
    {
      buyerOrgId: buyerOrg._id, userId: buyerQa._id, type: 'sample',
      payload: {
        productId: moringa._id, moq: 5,
        deliveryLocation: 'Shanghai, China', targetTimeline: '2 weeks',
        notes: 'Need 5kg moringa powder samples for our nutrition R&D lab evaluation.',
      },
      status: 'pending',
    },
    {
      buyerOrgId: buyerOrg2._id, userId: euroBuyer._id, type: 'rfq',
      payload: {
        productId: pepper._id, moq: 1000,
        deliveryLocation: 'Rotterdam, Netherlands', targetTimeline: '6-8 weeks',
        notes: 'Need CIF pricing for Malabar grade black pepper. Piperine min 5.5% required.',
      },
      status: 'pending',
    },
  ]);

  // ═══════════════════════════════════════════════════
  // ── Summary ──
  // ═══════════════════════════════════════════════════
  const totalScans = scanEvents.length;
  console.log('\n✓  Seed complete!');
  console.log('══════════════════════════════════════════');
  console.log('  Data summary:');
  console.log('    Organizations : 4');
  console.log('    Users         : 9');
  console.log('    Products      : 6');
  console.log('    Batches       : 8 (5 published, 1 ready, 1 draft, 1 archived)');
  console.log('    Documents     : 24');
  console.log(`    Audit Events  : ${auditEntries.length + totalScans}`);
  console.log(`    QR Scans      : ~${totalScans} over 30 days`);
  console.log(`    Messages      : ${msgData.length}`);
  console.log('    Buyer Requests: 5');
  console.log('──────────────────────────────────────────');
  console.log('  Demo logins:');
  console.log('    ★ MASTER     : master@test.org            / test@123');
  console.log('    Admin        : admin@nilgirispice.org     / Admin@123');
  console.log('    QA           : qa@nilgirispice.org        / Qa@12345');
  console.log('    Publisher    : publish@nilgirispice.org   / Pub@12345');
  console.log('    Buyer Admin  : buyer@globalfoods.com      / Buyer@123');
  console.log('    Buyer QA     : buyerqa@globalfoods.com    / BuyerQA@1');
  console.log('    Procurement  : procurement@globalfoods.com/ Proc@123');
  console.log('    Auditor      : auditor@globalfoods.com    / Audit@123');
  console.log('    EU Buyer     : info@eurospice.de          / Euro@123');
  console.log('──────────────────────────────────────────');
  console.log('  Public pages:');
  console.log('    http://localhost:5173/p/nsc2026trm001pub');
  console.log('    http://localhost:5173/p/nsc2026bpp002pub');
  console.log('    http://localhost:5173/p/nsc2026cdm003pub');
  console.log('    http://localhost:5173/p/nsc2026mrg005pub');
  console.log('    http://localhost:5173/p/nsc2026trm007pub');
  console.log('══════════════════════════════════════════\n');
};

// Export for auto-seed from server.js
module.exports = { runSeed };

// Standalone execution
if (require.main === module) {
  (async () => {
    await connectDB();
    await runSeed();
    await mongoose.connection.close();
    process.exit(0);
  })().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
