import React, { useState, useEffect } from 'react';
import ForgeReconciler, {Modal, ModalTransition, Frame, ProgressTracker, RadioGroup, Form, ButtonGroup, Select, Label, FormHeader, FormSection, FormFooter, Textfield, Button} from '@forge/react';
import { view } from '@forge/bridge';

const App = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [modalStatus, setModalStatus] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    urgent: '',
    category: '',
    id: '',
    newsletter: ''
  });

  const newsOptions = [
    { name: 'newsletter', value: 'yesnews', label: 'Yes' },
    { name: 'newsletter', value: 'nonews', label: 'No' },
  ];

  const handleSubmitData = () => {
    const fields = Object.entries(formData).map(([key, value]) => ({
      key,
      value
    }));

    const data = {
      fields,
      isValid: true
    };

    view.submit(data).catch(err => console.error('Submit error:', err));
  };

  const handleFieldChange = (fieldName, value) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  return (
    <>
    <Form>
      <FormHeader title="Submit Ticket" />
      <FormSection>
        <ProgressTracker
          items={[
            {
              id: "1",
              label: "Basic Info",
              percentageComplete: currentStep >= 2 ? 100 : 0,
              status: currentStep === 1 ? "current" : currentStep > 1 ? "visited" : "unvisited",
            },
            {
              id: "2",
              label: "Additional Details",
              percentageComplete: 0,
              status: currentStep === 2 ? "current" : "unvisited",
            },
          ]}
        />
        {currentStep === 1 && (
          <>
            <Label labelFor="title">Title</Label>
            <Textfield 
              name="title"
              isRequired
              minLength={5}
              maxLength={100}
              onChange={(e) => handleFieldChange('title', e.target.value)}
              value={formData.title}
            />
            
            <Label labelFor="description">Description</Label>
            <Textfield 
              name="description"
              isRequired
              minLength={5}
              maxLength={3000}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              value={formData.description}
            />
            
            <Label labelFor="urgent">Urgent?</Label>
            <Select
              appearance="subtle"
              onChange={(option) => handleFieldChange('urgent', option.value)}
              options={[
                { label: 'Yes', value: 'yesurgent' },
                { label: 'No', value: 'nourgent' },
              ]}
            />
            
            <Label labelFor="category">Select category of the ticket</Label>
            <Select
              appearance="subtle"
              onChange={(option) => handleFieldChange('category', option.value)}
              options={[
                { label: 'Device Issue', value: 'di' },
                { label: 'Software malware', value: 'sm' },
                { label: 'Questions', value: 'q' },
              ]}
            />
          </>
        )}
        {currentStep === 2 && (
          <>
            <Label labelFor="id">ID</Label>
            <Textfield 
              name="id"
              isRequired
              maxLength={50}
              type="number"
              onChange={(e) => handleFieldChange('id', e.target.value)}
              value={formData.id}
            />
            
            <Label labelFor="newsletter">Do you want to get newsletter?</Label>
            <RadioGroup 
              onChange={(e) => handleFieldChange('newsletter', e.target.value)}
              options={newsOptions}
            />
          </>
        )}
      </FormSection>
      <FormFooter align="start">
        <ButtonGroup>
          <Button 
            appearance="primary" 
            onClick={() => setCurrentStep(1)}
            isDisabled={currentStep === 1}
          >
            Back
          </Button>
          {currentStep === 1 ? (
            <Button 
              appearance="primary" 
              onClick={() => setCurrentStep(2)}
            >
              Next
            </Button>
          ) : (
            <Button 
              appearance="primary" 
              onClick={handleSubmitData}
            >
              Save Data
            </Button>
          )}
          <Button appearance="warning" onClick={() => setModalStatus(true)}>
            Add Attachment
          </Button>
        </ButtonGroup>
      </FormFooter>
    </Form>
    <ModalTransition>
      {modalStatus && (
        <Modal onClose={() => setModalStatus(false)}>
          <Frame resource="attachments" />
        </Modal>
      )}
    </ModalTransition>
  </>
  );
};

ForgeReconciler.render(<App />);