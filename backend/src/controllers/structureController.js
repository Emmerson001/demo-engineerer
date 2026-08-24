const { mockDataStore } = require('../config/supabase');
const { sanitizeInput } = require('../utils/validation');

// GET ALL STRUCTURES (with Filtering by Category, Bedrooms, Floors, Price Range in ₦)
exports.getAllStructures = async (req, res, next) => {
  try {
    const { category, bedrooms, floors, min_price, max_price, search } = req.query;
    let structures = [...mockDataStore.structures];

    if (category && category !== 'All') {
      structures = structures.filter(s => s.structure_type.toLowerCase() === category.toLowerCase());
    }

    if (bedrooms && bedrooms !== 'Any') {
      const bCount = parseInt(bedrooms, 10);
      if (!isNaN(bCount)) {
        structures = structures.filter(s => s.bedrooms === bCount);
      }
    }

    if (floors && floors !== 'Any') {
      const fCount = parseInt(floors, 10);
      if (!isNaN(fCount)) {
        structures = structures.filter(s => s.floors === fCount);
      }
    }

    if (min_price) {
      const minP = Number(min_price);
      if (!isNaN(minP)) structures = structures.filter(s => s.base_price >= minP);
    }

    if (max_price) {
      const maxP = Number(max_price);
      if (!isNaN(maxP)) structures = structures.filter(s => s.base_price <= maxP);
    }

    if (search) {
      const q = search.toLowerCase();
      structures = structures.filter(s => 
        s.name.toLowerCase().includes(q) || 
        s.description.toLowerCase().includes(q) ||
        s.structure_type.toLowerCase().includes(q)
      );
    }

    return res.json({ success: true, count: structures.length, structures });
  } catch (error) {
    next(error);
  }
};

// GET STRUCTURE BY ID OR SLUG
exports.getStructureById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const structure = mockDataStore.structures.find(s => s.id === id || s.slug === id);

    if (!structure) {
      return res.status(404).json({ success: false, message: 'Structure package not found.' });
    }

    const service = mockDataStore.services.find(s => s.id === structure.service_id);

    return res.json({ success: true, structure, service });
  } catch (error) {
    next(error);
  }
};

// ADMIN: CREATE STRUCTURE WITH FILE UPLOAD SUPPORT
exports.createStructure = async (req, res, next) => {
  try {
    const { 
      service_id, name, description, structure_type, bedrooms, 
      bathrooms, floors, estimated_area, base_price, image_url, 
      gallery, features, architectural_details, estimated_duration 
    } = req.body;

    if (!name || !structure_type || !base_price) {
      return res.status(400).json({ success: false, message: 'Name, structure type, and base price are required.' });
    }

    // Process main image file upload if provided
    let finalImageUrl = image_url || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80';
    if (req.files && req.files['image_file'] && req.files['image_file'].length > 0) {
      finalImageUrl = `/uploads/${req.files['image_file'][0].filename}`;
    }

    // Process gallery files upload if provided
    let finalGallery = Array.isArray(gallery) ? gallery : [finalImageUrl];
    if (req.files && req.files['gallery_files'] && req.files['gallery_files'].length > 0) {
      const uploadedGalleryUrls = req.files['gallery_files'].map(f => `/uploads/${f.filename}`);
      finalGallery = [finalImageUrl, ...uploadedGalleryUrls];
    }

    const newStructure = {
      id: 'r' + Date.now().toString(16) + '0000000000',
      service_id: service_id || mockDataStore.services[0].id,
      name: sanitizeInput(name),
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
      description: sanitizeInput(description || ''),
      structure_type: sanitizeInput(structure_type),
      bedrooms: Number(bedrooms) || 0,
      bathrooms: Number(bathrooms) || 0,
      floors: Number(floors) || 1,
      estimated_area: sanitizeInput(estimated_area || '300 sqm'),
      base_price: Number(base_price),
      image_url: finalImageUrl,
      gallery: finalGallery,
      features: Array.isArray(features) ? features : ['Modern Finish', 'Ensuite Bedrooms', 'Structural Guarantee'],
      architectural_details: architectural_details || {},
      estimated_duration: estimated_duration || '6-10 Months',
      status: 'active',
      created_at: new Date().toISOString()
    };

    mockDataStore.structures.push(newStructure);

    return res.status(201).json({ success: true, message: 'Structure package created successfully with image files.', structure: newStructure });
  } catch (error) {
    next(error);
  }
};

// ADMIN: UPDATE STRUCTURE & PRICE
exports.updateStructure = async (req, res, next) => {
  try {
    const { id } = req.params;
    const structure = mockDataStore.structures.find(s => s.id === id);

    if (!structure) {
      return res.status(404).json({ success: false, message: 'Structure not found.' });
    }

    const fields = req.body;
    Object.keys(fields).forEach(key => {
      if (key === 'base_price' || key === 'bedrooms' || key === 'bathrooms' || key === 'floors') {
        structure[key] = Number(fields[key]);
      } else {
        structure[key] = fields[key];
      }
    });

    if (req.files && req.files['image_file'] && req.files['image_file'].length > 0) {
      structure.image_url = `/uploads/${req.files['image_file'][0].filename}`;
    }

    if (req.files && req.files['gallery_files'] && req.files['gallery_files'].length > 0) {
      const uploadedGalleryUrls = req.files['gallery_files'].map(f => `/uploads/${f.filename}`);
      structure.gallery = [structure.image_url, ...uploadedGalleryUrls];
    }

    return res.json({ success: true, message: 'Structure updated successfully.', structure });
  } catch (error) {
    next(error);
  }
};

// ADMIN: DELETE STRUCTURE
exports.deleteStructure = async (req, res, next) => {
  try {
    const { id } = req.params;
    const index = mockDataStore.structures.findIndex(s => s.id === id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Structure not found.' });
    }

    mockDataStore.structures.splice(index, 1);
    return res.json({ success: true, message: 'Structure deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
