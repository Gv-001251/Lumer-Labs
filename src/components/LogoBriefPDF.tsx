import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    paddingTop: 50,
    paddingBottom: 60,
    paddingLeft: 40,
    paddingRight: 40,
    backgroundColor: '#070708',
    color: '#F5F5F7',
    fontFamily: 'Helvetica',
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: '#1c1c1e',
    paddingBottom: 15,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 9,
    color: '#8E8E93',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  section: {
    marginBottom: 15,
    padding: 15,
    borderRadius: 8,
    backgroundColor: '#0b0b0d',
    borderWidth: 1,
    borderColor: '#1c1c1e',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#ffffff',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1c1c1e',
    paddingBottom: 6,
  },
  qaBlock: {
    marginBottom: 8,
  },
  question: {
    fontSize: 8.5,
    color: '#8E8E93',
    marginBottom: 3,
    fontWeight: 'bold',
  },
  answer: {
    fontSize: 9.5,
    color: '#ffffff',
    lineHeight: 1.4,
  },
  imageContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 8,
  },
  uploadedImage: {
    width: 130,
    height: 130,
    objectFit: 'contain',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#1c1c1e',
    backgroundColor: '#070708',
  },
  footer: {
    position: 'absolute',
    bottom: 25,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: '#1c1c1e',
    paddingTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 7,
    color: '#8E8E93',
  },
});

interface LogoBriefData {
  brandName: string;
  brandServices: string;
  motivation: string;
  slogan: string;
  missionStatement: string;
  mission: string;
  vision: string;
  values: string;
  strengths: string;
  targetAudience: string;
  targetAge: string;
  targetAttract: string;
  emotions: string;
  keywords: string;
  style: string;
  tone: string;
  audienceType: string;
  logoGoals: string;
  logoSuccess: string;
  colors: string;
  colorPrefs: string;
  typoPrefs: string;
  logoType: string;
  competitors: string;
  inspiration: string;
  links: string;
  additionalInfo: string;
  uploadedLogos: string[];
}

export function LogoBriefPDF({ data }: { data: LogoBriefData }) {
  const validLogos = Array.isArray(data.uploadedLogos)
    ? data.uploadedLogos.filter((logo) =>
        /^data:image\/(png|jpe?g);base64,/i.test(logo)
      )
    : [];

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>LUMER LABS</Text>
            <Text style={styles.subtitle}>Logo Design Brief Questionnaire</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ fontSize: 9, color: '#ffffff' }}>Date: {new Date().toLocaleDateString()}</Text>
            <Text style={{ fontSize: 8, color: '#8E8E93', marginTop: 2 }}>Brand: {data.brandName || 'N/A'}</Text>
          </View>
        </View>

        {/* Section 1: Company & Brand Overview */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>1. Company & Brand Overview</Text>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Brand Name & Meaning:</Text>
            <Text style={styles.answer}>{data.brandName || 'N/A'}</Text>
          </View>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Services or Products Provided:</Text>
            <Text style={styles.answer}>{data.brandServices || 'N/A'}</Text>
          </View>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Motivation & Why Started:</Text>
            <Text style={styles.answer}>{data.motivation || 'N/A'}</Text>
          </View>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Strapline or Slogan:</Text>
            <Text style={styles.answer}>{data.slogan || 'N/A'}</Text>
          </View>
        </View>

        {/* Section 2: Brand Strategy */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>2. Brand Strategy</Text>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Mission Statement:</Text>
            <Text style={styles.answer}>{data.missionStatement || 'N/A'}</Text>
          </View>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Brand Mission:</Text>
            <Text style={styles.answer}>{data.mission || 'N/A'}</Text>
          </View>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Vision for the Company:</Text>
            <Text style={styles.answer}>{data.vision || 'N/A'}</Text>
          </View>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Brand Values:</Text>
            <Text style={styles.answer}>{data.values || 'N/A'}</Text>
          </View>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Strengths:</Text>
            <Text style={styles.answer}>{data.strengths || 'N/A'}</Text>
          </View>
        </View>

        {/* Section 3: Target Audience */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>3. Target Audience</Text>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Primary Target Audience:</Text>
            <Text style={styles.answer}>{data.targetAudience || 'N/A'}</Text>
          </View>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Audience Age Group:</Text>
            <Text style={styles.answer}>{data.targetAge || 'N/A'}</Text>
          </View>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Attraction Factors:</Text>
            <Text style={styles.answer}>{data.targetAttract || 'N/A'}</Text>
          </View>
        </View>

        {/* Section 4: Brand Personality & Perception */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>4. Brand Personality & Perception</Text>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Emotions to Evoke:</Text>
            <Text style={styles.answer}>{data.emotions || 'N/A'}</Text>
          </View>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Three Keywords for the Logo:</Text>
            <Text style={styles.answer}>{data.keywords || 'N/A'}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 20, marginTop: 5 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.question}>Traditional vs. Modern:</Text>
              <Text style={styles.answer}>{data.style || 'N/A'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.question}>Friendly vs. Corporate:</Text>
              <Text style={styles.answer}>{data.tone || 'N/A'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.question}>B2C vs. B2B:</Text>
              <Text style={styles.answer}>{data.audienceType || 'N/A'}</Text>
            </View>
          </View>
        </View>

        {/* Section 5: Logo Goals */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>5. Logo Goals</Text>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>What to Accomplish:</Text>
            <Text style={styles.answer}>{data.logoGoals || 'N/A'}</Text>
          </View>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Definition of a Successful Logo:</Text>
            <Text style={styles.answer}>{data.logoSuccess || 'N/A'}</Text>
          </View>
        </View>

        {/* Section 6: Logo Design Preferences */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>6. Logo Design Preferences</Text>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Colors in Mind:</Text>
            <Text style={styles.answer}>{data.colors || 'N/A'}</Text>
          </View>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Color Preferences:</Text>
            <Text style={styles.answer}>{data.colorPrefs || 'N/A'}</Text>
          </View>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Typography Preferences:</Text>
            <Text style={styles.answer}>{data.typoPrefs || 'N/A'}</Text>
          </View>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Logo Mark Structure Preference:</Text>
            <Text style={styles.answer}>{data.logoType || 'N/A'}</Text>
          </View>
        </View>

        {/* Section 7: Competitor & Inspiration */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>7. Competitor & Inspiration</Text>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Competitors:</Text>
            <Text style={styles.answer}>{data.competitors || 'N/A'}</Text>
          </View>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Logos Liked & Why:</Text>
            <Text style={styles.answer}>{data.inspiration || 'N/A'}</Text>
          </View>
          <View style={styles.qaBlock}>
            <Text style={styles.question}>Pinterest/Behance/Dribbble links:</Text>
            <Text style={styles.answer}>{data.links || 'N/A'}</Text>
          </View>
          
          {/* Render uploaded image attachments if present */}
          {validLogos.length > 0 && (
            <View style={{ marginTop: 8 }} wrap={false}>
              <Text style={styles.question}>Uploaded Logo Inspiration(s):</Text>
              <View style={styles.imageContainer}>
                {validLogos.map((logo, idx) => (
                  <Image key={idx} src={logo} style={styles.uploadedImage} />
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Additional Info */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>Additional Information</Text>
          <Text style={styles.answer}>{data.additionalInfo || 'No additional information specified.'}</Text>
        </View>

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>Confidential - Lumer Labs Logo Design Brief Questionnaire</Text>
          <Text style={styles.footerText}>Lumer Labs Agency</Text>
        </View>
      </Page>
    </Document>
  );
}
