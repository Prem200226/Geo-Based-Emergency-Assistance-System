import React, { useState } from 'react';
import { Form, Button, Row, Col, Alert } from 'react-bootstrap';
import { citizenAPI } from '../services/api';
import { getCurrentLocation } from '../services/locationService';

const EmergencyImageForm = ({ onSuccess }) => {
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [targetDepartment, setTargetDepartment] = useState(1); // 1=POLICE, 2=HOSPITAL, 3=BOTH
  const [loading, setLoading] = useState(false);
  const [locationStatus, setLocationStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image || !description.trim()) return;

    setLoading(true);
    setLocationStatus('Getting your location...');
    
    try {
      // Get current location
      const location = await getCurrentLocation();
      
      const formData = new FormData();
      formData.append('Image', image);
      formData.append('Description', description);
      formData.append('TargetDepartment', targetDepartment);
      formData.append('Latitude', location.latitude);
      formData.append('Longitude', location.longitude);
      if (location.address) {
        formData.append('Address', location.address);
      }

      await citizenAPI.createImageEmergency(formData);
      setDescription('');
      setImage(null);
      setTargetDepartment(1);
      setLocationStatus('');
      e.target.reset();
      onSuccess('📸 Emergency image sent successfully!');
    } catch (locationError) {
      // Send without location if geolocation fails
      try {
        const formData = new FormData();
        formData.append('Image', image);
        formData.append('Description', description);
        formData.append('TargetDepartment', targetDepartment);

        await citizenAPI.createImageEmergency(formData);
        setDescription('');
        setImage(null);
        setTargetDepartment(1);
        e.target.reset();
        onSuccess('📸 Emergency image sent (location unavailable)');
      } catch (error) {
        onSuccess('Failed to send emergency image', 'danger');
      }
    } finally {
      setLoading(false);
      setLocationStatus('');
    }
  };

  return (
    <div>
      <h5 className="mb-3">📸 Report Emergency - Image</h5>
      
      {locationStatus && (
        <Alert variant="info" className="mb-3">
          📍 {locationStatus}
        </Alert>
      )}
      
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>Emergency Description *</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your emergency..."
            required
          />
        </Form.Group>
        
        <Form.Group className="mb-3">
          <Form.Label>Send to Department *</Form.Label>
          <div>
            <Form.Check
              type="radio"
              id="police-img"
              name="targetDepartmentImg"
              label="🚓 Police"
              value={1}
              checked={targetDepartment == 1}
              onChange={(e) => setTargetDepartment(e.target.value)}
            />
            <Form.Check
              type="radio"
              id="hospital-img"
              name="targetDepartmentImg"
              label="🏥 Hospital"
              value={2}
              checked={targetDepartment == 2}
              onChange={(e) => setTargetDepartment(e.target.value)}
            />
            <Form.Check
              type="radio"
              id="both-img"
              name="targetDepartmentImg"
              label="🚓🏥 Both (Police + Hospital)"
              value={3}
              checked={targetDepartment == 3}
              onChange={(e) => setTargetDepartment(e.target.value)}
            />
          </div>
        </Form.Group>
        
        <Form.Group className="mb-3">
          <Form.Label>Upload Image *</Form.Label>
          <Form.Control
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
            required
          />
        </Form.Group>
        <Row>
          <Col>
            <Button 
              type="submit" 
              variant="warning" 
              disabled={loading || !image || !description.trim()}
              className="w-100"
              size="lg"
            >
              {loading ? 'Uploading...' : '📷 Send Emergency Image'}
            </Button>
          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default EmergencyImageForm;