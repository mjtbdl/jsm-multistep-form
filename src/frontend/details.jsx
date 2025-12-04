import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Text, Heading, Strong } from '@forge/react';
import { view, requestJira } from '@forge/bridge';

const App = () => {
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const context = await view.getContext();
        console.log('Context:', context);
        
        const regex = /extension\/([a-f0-9\-]+)\//;
        const match = context.localId.match(regex);
        
        if (match) {
          const uuid = match[1];
          const issueKey = context.extension.request.key;
          
          const response = await requestJira(
            `/rest/api/2/issue/${issueKey}/properties/${uuid}`
          );
          const data = await response.json();
          console.log('Retrieved data:', data);
          
          setFormData(data.value);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return <Text>Loading...</Text>;
  }

  if (!formData || !formData.fields) {
    return <Text>No form data available</Text>;
  }

  const getFieldValue = (fieldKey) => {
    const field = formData.fields.find(f => f.key === fieldKey);
    return field ? field.value : 'N/A';
  };

  return (
    <>
      <Heading size="medium">Submitted Form Data</Heading>
      
      <Text>
        <Strong>Title:</Strong> {getFieldValue('title')}
      </Text>
      <Text>
        <Strong>Description:</Strong> {getFieldValue('description')}
      </Text>
      <Text>
        <Strong>Urgent:</Strong> {getFieldValue('urgent')}
      </Text>
      <Text>
        <Strong>Category:</Strong> {getFieldValue('category')}
      </Text>
      <Text>
        <Strong>ID:</Strong> {getFieldValue('id')}
      </Text>
      <Text>
        <Strong>Newsletter:</Strong> {getFieldValue('newsletter')}
      </Text>
    </>
  );
};

ForgeReconciler.render(<App />);