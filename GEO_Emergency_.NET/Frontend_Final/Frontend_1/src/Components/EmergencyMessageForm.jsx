import React, { useState } from 'react';
import { Form, Button, Row, Col, Alert } from 'react-bootstrap';
import { citizenAPI } from '../services/api';
import { getCurrentLocation } from '../services/locationService';

const EmergencyMessageForm = ({ onSuccess }) => {
  const [description, setDescription] = useState('');
  const [targetDepartment, setTargetDepartment] = useState(1); // 1=POLICE, 2=HOSPITAL, 3=BOTH
  const [loading, setLoading] = useState(false);
  const [locationStatus, setLocationStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) return;

    setLoading(true);
    setLocationStatus('Getting your location...');
    
    try {
      // Get current location
      const location = await getCurrentLocation();
      
      await citizenAPI.createMessageEmergency({ 
        description, 
        targetDepartment: parseInt(targetDepartment),
        latitude: location.latitude,
        longitude: location.longitude,
        address: location.address
      });
      
      setDescription('');
      setTargetDepartment(1);
      setLocationStatus('');
      onSuccess('📱 Emergency message sent successfully!');
    } catch (locationError) {
      // Send without location if geolocation fails
      try {
        await citizenAPI.createMessageEmergency({ 
          description, 
          targetDepartment: parseInt(targetDepartment)
        });
        setDescription('');
        setTargetDepartment(1);
        onSuccess('📱 Emergency message sent (location unavailable)');
      } catch (error) {
        onSuccess('Failed to send emergency message', 'danger');
      }
    } finally {
      setLoading(false);
      setLocationStatus('');
    }
  };

  return (
    <div>
      <h5 className="mb-3">📱 Report Emergency - Message</h5>
      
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
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your emergency in detail..."
            required
          />
        </Form.Group>
        
        <Form.Group className="mb-3">
          <Form.Label>Send to Department *</Form.Label>
          <div>
            <Form.Check
              type="radio"
              id="police"
              name="targetDepartment"
              label="🚓 Police"
              value={1}
              checked={targetDepartment == 1}
              onChange={(e) => setTargetDepartment(e.target.value)}
            />
            <Form.Check
              type="radio"
              id="hospital"
              name="targetDepartment"
              label="🏥 Hospital"
              value={2}
              checked={targetDepartment == 2}
              onChange={(e) => setTargetDepartment(e.target.value)}
            />
            <Form.Check
              type="radio"
              id="both"
              name="targetDepartment"
              label="🚓🏥 Both (Police + Hospital)"
              value={3}
              checked={targetDepartment == 3}
              onChange={(e) => setTargetDepartment(e.target.value)}
            />
          </div>
        </Form.Group>
        
        <Row>
          <Col>
            <Button 
              type="submit" 
              variant="warning" 
              disabled={loading || !description.trim()}
              className="w-100"
              size="lg"
            >
              {loading ? 'Sending...' : '📤 Send Emergency Message'}
            </Button>
          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default EmergencyMessageForm;