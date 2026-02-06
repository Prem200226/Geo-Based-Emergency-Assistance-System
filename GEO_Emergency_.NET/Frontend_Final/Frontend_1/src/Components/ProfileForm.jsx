import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col } from 'react-bootstrap';
import { citizenAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ProfileForm = ({ onSuccess }) => {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    userId: user?.userId || 1,
    fullName: '',
    phoneNumber: '',
    newPassword: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await citizenAPI.getProfile(user?.userId || 1);
      const userData = response.data;
      setProfile({
        userId: userData.userId,
        fullName: userData.fullName || '',
        phoneNumber: userData.phoneNumber || '',
        newPassword: ''
      });
    } catch (error) {
      onSuccess('Failed to load profile', 'danger');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await citizenAPI.updateProfile(profile.userId, profile);
      setProfile(prev => ({ ...prev, newPassword: '' }));
      onSuccess('👤 Profile updated successfully!');
    } catch (error) {
      onSuccess('Failed to update profile', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setProfile(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div>
      <h5 className="mb-3">👤 My Profile</h5>
      <Form onSubmit={handleSubmit}>
        <Row>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label>Full Name *</Form.Label>
              <Form.Control
                type="text"
                name="fullName"
                value={profile.fullName}
                onChange={handleChange}
                required
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label>Phone Number *</Form.Label>
              <Form.Control
                type="tel"
                name="phoneNumber"
                value={profile.phoneNumber}
                onChange={handleChange}
                required
              />
            </Form.Group>
          </Col>
        </Row>
        <Form.Group className="mb-4">
          <Form.Label>New Password (leave blank to keep current)</Form.Label>
          <Form.Control
            type="password"
            name="newPassword"
            value={profile.newPassword}
            onChange={handleChange}
            placeholder="Enter new password"
          />
        </Form.Group>
        <Row>
          <Col>
            <Button 
              type="submit" 
              variant="primary" 
              disabled={loading}
              className="w-100"
              size="lg"
            >
              {loading ? 'Updating...' : '💾 Update Profile'}
            </Button>
          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default ProfileForm;