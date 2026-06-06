import React from 'react';
import { View, Text, TouchableOpacity, Linking } from 'react-native';
import { Document, DocumentType } from '../../types';
import { Colors } from '../../constants/theme';

const DOC_ICONS: Record<DocumentType, string> = {
  patta: '📜',
  ec: '📋',
  rera_certificate: '🏛️',
  dtcp_approval: '🏗️',
  cmda_approval: '🏙️',
  sale_deed: '📝',
  other: '📄',
};

const DOC_LABELS: Record<DocumentType, string> = {
  patta: 'Patta (Title Deed)',
  ec: 'Encumbrance Certificate',
  rera_certificate: 'RERA Certificate',
  dtcp_approval: 'DTCP Approval',
  cmda_approval: 'CMDA Approval',
  sale_deed: 'Sale Deed',
  other: 'Other Document',
};

interface DocumentViewerProps {
  documents: Document[];
}

export default function DocumentViewer({ documents }: DocumentViewerProps) {
  if (documents.length === 0) {
    return (
      <View style={{ padding: 16, backgroundColor: Colors.gray50, borderRadius: 12 }}>
        <Text style={{ fontSize: 13, color: Colors.gray400, textAlign: 'center' }}>
          No documents uploaded yet
        </Text>
      </View>
    );
  }

  return (
    <View style={{ gap: 10 }}>
      {documents.map((doc) => (
        <TouchableOpacity
          key={doc.id}
          onPress={() => Linking.openURL(doc.url)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: 14,
            backgroundColor: Colors.gray50,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: doc.verified ? Colors.primary + '40' : Colors.gray200,
            gap: 12,
          }}
        >
          <Text style={{ fontSize: 24 }}>{DOC_ICONS[doc.type]}</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: Colors.gray800 }}>
              {DOC_LABELS[doc.type]}
            </Text>
            <Text style={{ fontSize: 11, color: doc.verified ? Colors.primary : Colors.gray400, marginTop: 2 }}>
              {doc.verified ? '✓ Verified by Admin' : 'Pending verification'}
            </Text>
          </View>
          <View style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 18 }}>⬇️</Text>
            <Text style={{ fontSize: 10, color: Colors.gray400 }}>Download</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}
