/**
 * Blog controller for Temple Management System
 */
const BlogModel = require('../models/blog.model');
const path = require('path');
const fs = require('fs');

class BlogController {
  /**
   * Display blogs list
   */
  index(req, res) {
    const blogs = BlogModel.getAllBlogs('published');
    
    res.render('pages/blogs/index', {
      title: 'Blogs - Temple Management System',
      blogs
    });
  }
  
  /**
   * Display single blog
   */
  show(req, res) {
    const blogId = req.params.id;
    const blog = BlogModel.findById(blogId);
    
    if (!blog || blog.status !== 'published') {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The blog you are looking for does not exist.'
      });
    }
    
    res.render('pages/blogs/show', {
      title: `${blog.title} - Temple Management System`,
      blog
    });
  }
  
  /**
   * Display user blogs
   */
  userBlogs(req, res) {
    // Check if user is logged in
    if (!req.session.user) {
      req.session.redirectUrl = '/dashboard/blogs';
      req.session.error_msg = 'Please log in to view your blogs';
      return res.redirect('/auth/login');
    }
    
    const blogs = BlogModel.getBlogsByAuthorId(req.session.user.id);
    
    res.render('pages/dashboard/blogs/index', {
      title: 'My Blogs - Temple Management System',
      blogs
    });
  }
  
  /**
   * Display blog creation form
   */
  create(req, res) {
    // Check if user is logged in
    if (!req.session.user) {
      req.session.redirectUrl = '/dashboard/blogs/create';
      req.session.error_msg = 'Please log in to create a blog';
      return res.redirect('/auth/login');
    }
    
    res.render('pages/dashboard/blogs/create', {
      title: 'Create Blog - Temple Management System',
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Store a new blog
   */
  store(req, res) {
    // Check if user is logged in
    if (!req.session.user) {
      return res.redirect('/auth/login');
    }
    
    const { title, content } = req.body;
    const authorId = req.session.user.id;
    
    // Validate input
    const errors = {};
    
    if (!title) {
      errors.title = 'Title is required';
    }
    
    if (!content) {
      errors.content = 'Content is required';
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      req.session.form_data = { title, content };
      return res.redirect('/dashboard/blogs/create');
    }
    
    // Handle image upload
    let featuredImage = null;
    if (req.file) {
      featuredImage = `/uploads/blogs/${req.file.filename}`;
    }
    
    // Create blog
    const blogData = {
      title,
      content,
      author_id: authorId,
      featured_image: featuredImage,
      status: 'draft' // New blogs are draft by default
    };
    
    const blogId = BlogModel.createBlog(blogData);
    
    if (blogId) {
      req.session.success_msg = 'Your blog has been created successfully! It will be reviewed by an admin before publishing.';
      res.redirect('/dashboard/blogs');
    } else {
      req.session.form_errors = { general: 'Failed to create blog. Please try again.' };
      req.session.form_data = { title, content };
      res.redirect('/dashboard/blogs/create');
    }
  }
  
  /**
   * Display blog edit form
   */
  edit(req, res) {
    // Check if user is logged in
    if (!req.session.user) {
      req.session.redirectUrl = `/dashboard/blogs/${req.params.id}/edit`;
      req.session.error_msg = 'Please log in to edit your blog';
      return res.redirect('/auth/login');
    }
    
    const blogId = req.params.id;
    const blog = BlogModel.findById(blogId);
    
    if (!blog) {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The blog you are looking for does not exist.'
      });
    }
    
    // Check if user is the author
    if (blog.author_id !== req.session.user.id && req.session.user.role !== 'admin') {
      req.session.error_msg = 'You do not have permission to edit this blog.';
      return res.redirect('/dashboard/blogs');
    }
    
    res.render('pages/dashboard/blogs/edit', {
      title: `Edit ${blog.title} - Temple Management System`,
      blog,
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Update a blog
   */
  update(req, res) {
    // Check if user is logged in
    if (!req.session.user) {
      return res.redirect('/auth/login');
    }
    
    const blogId = req.params.id;
    const { title, content } = req.body;
    
    const blog = BlogModel.findById(blogId);
    
    if (!blog) {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The blog you are looking for does not exist.'
      });
    }
    
    // Check if user is the author
    if (blog.author_id !== req.session.user.id && req.session.user.role !== 'admin') {
      req.session.error_msg = 'You do not have permission to edit this blog.';
      return res.redirect('/dashboard/blogs');
    }
    
    // Validate input
    const errors = {};
    
    if (!title) {
      errors.title = 'Title is required';
    }
    
    if (!content) {
      errors.content = 'Content is required';
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      req.session.form_data = { title, content };
      return res.redirect(`/dashboard/blogs/${blogId}/edit`);
    }
    
    // Handle image upload
    let featuredImage = null;
    if (req.file) {
      featuredImage = `/uploads/blogs/${req.file.filename}`;
      
      // Delete old image if exists
      if (blog.featured_image) {
        const oldImagePath = path.join(__dirname, '../../public', blog.featured_image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
    }
    
    // Update blog
    const blogData = {
      title,
      content,
      status: blog.status // Maintain existing status
    };
    
    // Only add featured image if a new one was uploaded
    if (featuredImage) {
      blogData.featured_image = featuredImage;
    }
    
    const result = BlogModel.updateBlog(blogId, blogData);
    
    if (result) {
      req.session.success_msg = 'Your blog has been updated successfully!';
      res.redirect('/dashboard/blogs');
    } else {
      req.session.form_errors = { general: 'Failed to update blog. Please try again.' };
      req.session.form_data = { title, content };
      res.redirect(`/dashboard/blogs/${blogId}/edit`);
    }
  }
  
  /**
   * Display admin blogs list
   */
  adminIndex(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const blogs = BlogModel.getAllBlogs();
    
    res.render('pages/admin/blogs/index', {
      title: 'Manage Blogs - Admin Dashboard',
      blogs
    });
  }
  
  /**
   * Display admin blog view
   */
  adminView(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const blogId = req.params.id;
    const blog = BlogModel.findById(blogId);
    
    if (!blog) {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The blog you are looking for does not exist.'
      });
    }
    
    res.render('pages/admin/blogs/view', {
      title: `${blog.title} - Admin Dashboard`,
      blog
    });
  }
  
  /**
   * Approve a blog
   */
  approve(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const blogId = req.params.id;
    const result = BlogModel.updateBlogStatus(blogId, 'published');
    
    if (result) {
      req.session.success_msg = 'Blog has been approved and published successfully!';
    } else {
      req.session.error_msg = 'Failed to approve blog. Please try again.';
    }
    
    res.redirect('/admin/blogs');
  }
  
  /**
   * Reject a blog
   */
  reject(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const blogId = req.params.id;
    const result = BlogModel.updateBlogStatus(blogId, 'draft');
    
    if (result) {
      req.session.success_msg = 'Blog has been rejected successfully!';
    } else {
      req.session.error_msg = 'Failed to reject blog. Please try again.';
    }
    
    res.redirect('/admin/blogs');
  }
}

module.exports = new BlogController();