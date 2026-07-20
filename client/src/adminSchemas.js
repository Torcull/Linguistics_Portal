// Field specs driving the generic admin create/edit form (RecordForm.jsx) for each
// resource. Keeps the 8 admin CRUD screens as one config-driven component instead of
// 8 bespoke forms.

export const RESOURCE_SCHEMAS = {
  archives: {
    label: 'Archives',
    endpoint: 'archives',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'country', label: 'Country', type: 'text' },
      { name: 'website', label: 'Website', type: 'text' },
    ],
  },
  estates: {
    label: 'Estates',
    endpoint: 'estates',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'archive', label: 'Archive', type: 'reference', resource: 'archives', required: true },
    ],
  },
  collections: {
    label: 'Collections',
    endpoint: 'collections',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'estate', label: 'Estate', type: 'reference', resource: 'estates', required: true },
      { name: 'archive', label: 'Archive', type: 'reference', resource: 'archives', required: true },
    ],
  },
  languages: {
    label: 'Languages',
    endpoint: 'languages',
    importable: true,
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'alternateNames', label: 'Alternate names (comma-separated)', type: 'stringlist' },
      { name: 'isoCode', label: 'ISO code', type: 'text' },
      { name: 'family', label: 'Family', type: 'text' },
      { name: 'region', label: 'Region', type: 'text' },
      { name: 'l1Speakers', label: 'L1 speakers (approximate, free text)', type: 'text' },
      { name: 'status', label: 'Status', type: 'text' },
      { name: 'lastNativeSpeaker', label: 'Last native speaker', type: 'text' },
      { name: 'revitalizationEfforts', label: 'Revitalization efforts', type: 'textarea' },
      {
        name: 'surveyStatus',
        label: 'Material survey status',
        type: 'select',
        options: ['not_started', 'partial', 'complete'],
      },
      { name: 'latitude', label: 'Latitude', type: 'number' },
      { name: 'longitude', label: 'Longitude', type: 'number' },
      { name: 'notes', label: 'Notes', type: 'textarea' },
    ],
  },
  'physical-units': {
    label: 'Physical units',
    endpoint: 'physical-units',
    fields: [
      { name: 'referenceNumber', label: 'Reference number', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'parent', label: 'Parent unit (for nesting)', type: 'reference', resource: 'physical-units' },
      { name: 'collectionRef', label: 'Collection', type: 'reference', resource: 'collections', required: true },
      { name: 'archive', label: 'Archive', type: 'reference', resource: 'archives', required: true },
      { name: 'currentLocation', label: 'Current location', type: 'text' },
      { name: 'notes', label: 'Notes', type: 'textarea' },
    ],
  },
  entries: {
    label: 'Entries',
    endpoint: 'entries',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'discipline', label: 'Discipline (free text)', type: 'text' },
      { name: 'language', label: 'Language', type: 'reference', resource: 'languages' },
      { name: 'collectionRef', label: 'Collection', type: 'reference', resource: 'collections', required: true },
      { name: 'visibility', label: 'Visibility', type: 'select', options: ['public', 'restricted', 'hidden'] },
      { name: 'restrictionReason', label: 'Restriction reason', type: 'text' },
    ],
  },
  items: {
    label: 'Intellectual items',
    endpoint: 'items',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'type', label: 'Type (free text — e.g. dictionary, photographs, correspondence)', type: 'text' },
      { name: 'dateRange', label: 'Date range', type: 'text' },
      { name: 'entry', label: 'Entry', type: 'reference', resource: 'entries', required: true },
      { name: 'language', label: 'Language', type: 'reference', resource: 'languages' },
      { name: 'discipline', label: 'Discipline', type: 'text' },
      { name: 'isOriginalWork', label: 'Original work', type: 'checkbox' },
      { name: 'hostedHere', label: 'Hosted on portal', type: 'checkbox' },
      { name: 'externalLink', label: 'External link', type: 'text' },
      { name: 'completeness', label: 'Completeness', type: 'select', options: ['complete', 'partial', 'stub'] },
      {
        name: 'scanPriority',
        label: 'Scan priority',
        type: 'select',
        options: ['necessary', 'unnecessary', 'uncertain'],
      },
      { name: 'visibility', label: 'Visibility', type: 'select', options: ['public', 'restricted', 'hidden'] },
      { name: 'restrictionReason', label: 'Restriction reason', type: 'text' },
    ],
  },
  scans: {
    label: 'Scans',
    endpoint: 'scans',
    fields: [
      { name: 'item', label: 'Item', type: 'reference', resource: 'items', required: true },
      { name: 'filePath', label: 'File path / URL', type: 'text', required: true },
      { name: 'isRepresentative', label: 'Representative (thumbnail)', type: 'checkbox' },
      { name: 'mixedContentNote', label: 'Mixed content note', type: 'text' },
      { name: 'visibility', label: 'Visibility', type: 'select', options: ['public', 'restricted', 'hidden'] },
    ],
  },
};

// Field used to label each resource's records in dropdowns and the records table.
export const OPTION_LABEL_FIELDS = {
  archives: 'name',
  estates: 'name',
  collections: 'name',
  languages: 'name',
  'physical-units': 'referenceNumber',
  entries: 'title',
  items: 'title',
  scans: 'filePath',
};
