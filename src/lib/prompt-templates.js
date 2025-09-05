export const contentTypeTemplates = {
  product_walkthrough: {
    title: 'Product Walkthrough',
    prompt: 'Present a detailed walkthrough of your product, highlighting key features, benefits, and how it solves customer problems. Show the product in action with clear explanations.',
  },
  facility_tour: {
    title: 'Facility Tour',
    prompt: 'Give a professional tour of your facility, showcasing key areas, equipment, and the overall environment. Highlight what makes your space special and welcoming.',
  },
  service_explanation: {
    title: 'Service Explanation',
    prompt: 'Explain your service offerings in detail, covering the process, benefits, and value proposition. Make it clear why customers should choose your services.',
  },
  welcome_message: {
    title: 'Welcome Message',
    prompt: 'Create a warm, professional welcome message introducing yourself and your business. Share your mission, values, and what customers can expect.',
  },
};

export const getContentTypeTemplate = (contentType) => {
  return contentTypeTemplates[contentType] || contentTypeTemplates.welcome_message;
};

export const getAllContentTypes = () => {
  return Object.keys(contentTypeTemplates);
};