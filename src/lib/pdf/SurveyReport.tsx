import { Document, Page, Text, View, StyleSheet, Font, Image } from '@react-pdf/renderer'
import { Database } from '@/types/database.types'

// Register standard fonts (Helvetica is built-in, but explicit declaration helps with some renderers)
// Font.register({ family: 'Helvetica', src: 'https://fonts.gstatic.com/s/helveticaneue/v70/1Ptsg8zYS_SKggPNyC0IT4ttDfA.ttf' });

type Project = Database['public']['Tables']['projects']['Row']
type Location = Database['public']['Tables']['locations']['Row']
type Item = Database['public']['Tables']['items']['Row']

export interface ProjectWithDetails extends Project {
    inspector?: Database['public']['Tables']['profiles']['Row'] | null
    cover_image_url?: string | null
    locations: (Location & {
        items: (Item & {
            samples?: { result: string | null, sample_id: string }[]
        })[]
    })[]
}

const styles = StyleSheet.create({
    page: {
        padding: 40,
        fontFamily: 'Helvetica',
        fontSize: 10,
        lineHeight: 1.5,
        color: '#333',
    },
    // Cover Page Styles
    coverContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
    },
    coverTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#111',
    },
    coverSubtitle: {
        fontSize: 16,
        color: '#555',
        marginBottom: 60,
    },
    clientBox: {
        borderTop: '1px solid #ccc',
        borderBottom: '1px solid #ccc',
        paddingVertical: 20,
        width: '80%',
        marginVertical: 40,
    },
    label: {
        fontSize: 8,
        color: '#888',
        marginBottom: 4,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    value: {
        fontSize: 12,
        marginBottom: 10,
        fontWeight: 'medium',
    },
    // Executive Summary Styles
    header: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        color: '#2563eb', // Professional Blue
        borderBottom: '2px solid #2563eb',
        paddingBottom: 6,
    },
    section: {
        marginBottom: 20,
    },
    text: {
        marginBottom: 8,
        fontSize: 10,
        textAlign: 'justify',
    },
    // Table Styles
    table: {
        width: '100%',
        borderStyle: 'solid',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        marginVertical: 10,
    },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#f3f4f6',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
        padding: 8,
    },
    tableRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
        padding: 8,
        alignItems: 'center',
    },
    col1: { width: '20%' }, // Location
    col2: { width: '35%' }, // Material
    col3: { width: '15%' }, // Condition
    col4: { width: '15%' }, // Quantity
    col5: { width: '15%' }, // Result

    // Header/Footer
    pageNumber: {
        position: 'absolute',
        fontSize: 8,
        bottom: 20,
        left: 0,
        right: 0,
        textAlign: 'center',
        color: '#9ca3af',
    },
    brandFooter: {
        position: 'absolute',
        fontSize: 8,
        bottom: 20,
        left: 40,
        color: '#9ca3af',
    }
})

// Methodology Boilerplate
const METHODOLOGY_TEXT = `This asbestos survey was conducted in accordance with EPA 40 CFR 763 (AHERA) and/or NESHAP protocols. The inspection involved a visual examination of the subject area to identify accessible suspect asbestos-containing materials (ACM).
Physical samples were collected from materials identified as suspect. These samples were analyzed by an accredited laboratory using Polarized Light Microscopy (PLM) with dispersion staining (EPA Method 600/R-93/116).
Materials containing greater than 1% asbestos are considered regulated ACM.`

export function SurveyReport({ project }: { project: ProjectWithDetails }) {
    // Flatten items for Exex Summary to find "Positives" or "Damaged"
    const allItems = project.locations.flatMap(l => l.items.map(i => {
        // Find result. Logic: if any sample is positive, item is positive.
        const samples = i.samples || []
        const hasPositive = samples.some(s => s.result?.toLowerCase().includes('positive') || s.result?.toLowerCase().includes('detected'))
        const resultString = hasPositive ? 'Positive' : samples.length > 0 ? 'Negative' : 'Pending'

        return {
            ...i,
            locationName: l.name,
            result: resultString
        }
    }))

    const summaryItems = allItems // Showing all for now to populate table, or filter by 'Poor'

    return (
        <Document>
            {/* Page 1: Cover Page */}
            <Page size="A4" style={styles.page}>
                <View style={styles.coverContainer}>
                    <Text style={styles.coverTitle}>ASBESTOS INSPECTION REPORT</Text>
                    <Text style={styles.coverSubtitle}>Comprehensive Survey</Text>

                    {/* Cover Photo */}
                    {project.cover_image_url ? (
                        <Image
                            src={project.cover_image_url}
                            style={{ width: 400, height: 300, objectFit: 'cover', borderRadius: 4, marginBottom: 20 }}
                        />
                    ) : (
                        <View style={{ width: 400, height: 300, backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center', marginBottom: 20 }}>
                            <Text style={{ color: '#aaa' }}>No Cover Photo</Text>
                        </View>
                    )}

                    <View style={styles.clientBox}>
                        <Text style={styles.label}>PROJECT NAME</Text>
                        <Text style={styles.value}>{project.name}</Text>

                        <Text style={styles.label}>PROPERTY ADDRESS</Text>
                        <Text style={styles.value}>{project.address || 'N/A'}</Text>

                        <Text style={styles.label}>INSPECTION DATE</Text>
                        <Text style={styles.value}>{new Date(project.created_at).toLocaleDateString()}</Text>

                        <Text style={styles.label}>REPORT ID</Text>
                        <Text style={styles.value}>{project.id.slice(0, 8).toUpperCase()}</Text>

                        {/* Inspector Info */}
                        {project.inspector && (
                            <>
                                <Text style={[styles.label, { marginTop: 20 }]}>INSPECTOR</Text>
                                <Text style={styles.value}>{project.inspector.full_name}</Text>

                                <Text style={styles.label}>LICENSE #</Text>
                                <Text style={styles.value}>{project.inspector.license_number || 'N/A'}</Text>

                                <Text style={styles.label}>COMPANY</Text>
                                <Text style={styles.value}>{project.inspector.company_name}</Text>
                            </>
                        )}
                    </View>

                    {/* Signature */}
                    {project.inspector?.signature_url && (
                        <View style={{ marginTop: 20, alignItems: 'center' }}>
                            <Image src={project.inspector.signature_url} style={{ width: 150, height: 50, objectFit: 'contain' }} />
                            <Text style={{ fontSize: 8, color: '#888', borderTop: '1px solid #ccc', paddingTop: 4, marginTop: 4 }}>
                                Authorized Signature
                            </Text>
                        </View>
                    )}

                    {/* Logo (Top) */}
                    {project.inspector?.logo_url && (
                        <View style={{ position: 'absolute', top: 40, right: 40 }}>
                            <Image src={project.inspector.logo_url} style={{ width: 80, height: 80, objectFit: 'contain' }} />
                        </View>
                    )}

                    <Text style={{ fontSize: 10, color: '#888', marginTop: 40 }}>
                        Generated by HazMat Reports
                    </Text>
                </View>
            </Page>

            {/* Page 2: Executive Summary & Methodology */}
            <Page size="A4" style={styles.page}>
                <View style={styles.section}>
                    <Text style={styles.header}>1. Executive Summary</Text>
                    <Text style={styles.text}>
                        At the request of the client, a visual inspection and sampling of suspect materials was performed at the subject property (referenced on the cover page) on {new Date(project.created_at).toLocaleDateString()}.
                    </Text>
                    <Text style={styles.text}>
                        The following table summarizes the materials identified during this inspection. Materials listed in <Text style={{ color: 'red' }}>Red</Text> or noted as 'Poor' condition or 'Positive' require immediate attention or abatement prior to disturbance.
                    </Text>
                </View>

                {/* Summary Table */}
                <View style={styles.table}>
                    <View style={styles.tableHeader}>
                        <Text style={[styles.text, styles.col1, { fontWeight: 'bold' }]}>Location</Text>
                        <Text style={[styles.text, styles.col2, { fontWeight: 'bold' }]}>Material</Text>
                        <Text style={[styles.text, styles.col3, { fontWeight: 'bold' }]}>Cond.</Text>
                        <Text style={[styles.text, styles.col4, { fontWeight: 'bold' }]}>Qty</Text>
                        <Text style={[styles.text, styles.col5, { fontWeight: 'bold' }]}>Result</Text>
                    </View>
                    {summaryItems.length === 0 ? (
                        <View style={styles.tableRow}>
                            <Text style={[styles.text, { width: '100%', textAlign: 'center', color: '#888' }]}>No items recorded.</Text>
                        </View>
                    ) : (
                        summaryItems.map((item, idx) => (
                            <View key={idx} style={styles.tableRow}>
                                <Text style={[styles.text, styles.col1]}>{item.locationName}</Text>
                                <Text style={[styles.text, styles.col2]}>{item.material_description}</Text>
                                <Text style={[styles.text, styles.col3, { color: item.condition === 'Poor' ? 'red' : 'black' }]}>
                                    {item.condition || '-'}
                                </Text>
                                <Text style={[styles.text, styles.col4]}>{item.quantity || '-'}</Text>
                                <Text style={[styles.text, styles.col5, {
                                    color: item.result === 'Positive' ? 'red' : item.result === 'Pending' ? '#d97706' : 'green',
                                    fontWeight: item.result === 'Positive' ? 'bold' : 'normal'
                                }]}>
                                    {item.result}
                                </Text>
                            </View>
                        ))
                    )}
                </View>

                <View style={[styles.section, { marginTop: 30 }]}>
                    <Text style={styles.header}>2. Methodology</Text>
                    <Text style={styles.text}>{METHODOLOGY_TEXT}</Text>
                </View>

                <Text style={styles.pageNumber} render={({ pageNumber, totalPages }) => (
                    `${pageNumber} / ${totalPages}`
                )} fixed />
                <Text style={styles.brandFooter} fixed>HazMat Reports - {project.name}</Text>
            </Page>

            {/* Page 3: Detailed Findings (Room by Room) */}
            <Page size="A4" style={styles.page}>
                <Text style={styles.header}>3. Detailed Findings</Text>

                {project.locations.map((location) => (
                    <View key={location.id} style={{ marginBottom: 20 }}>
                        <Text style={{ fontSize: 14, fontWeight: 'bold', backgroundColor: '#e5e7eb', padding: 5, marginBottom: 10 }}>
                            Location: {location.name}
                        </Text>
                        {location.items.length === 0 ? (
                            <Text style={{ fontSize: 10, fontStyle: 'italic', color: '#666', marginLeft: 10 }}>No suspect materials identified.</Text>
                        ) : (
                            location.items.map((item) => {
                                // Calculate result for detailed view too
                                const samples = item.samples || []
                                const hasPositive = samples.some(s => s.result?.toLowerCase().includes('positive') || s.result?.toLowerCase().includes('detected'))
                                const resultString = hasPositive ? 'Positive' : samples.length > 0 ? 'Negative' : 'Pending'

                                return (
                                    <View key={item.id} style={{ marginLeft: 10, marginBottom: 10, paddingBottom: 10, borderBottom: '1px solid #eee' }}>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                            <View style={{ width: '60%' }}>
                                                <Text style={{ fontSize: 11, fontWeight: 'bold' }}>{item.material_description}</Text>
                                                <Text style={{ fontSize: 10 }}>Condition: {item.condition || 'N/A'}</Text>
                                                <Text style={{ fontSize: 10 }}>Quantity: {item.quantity || 'N/A'}</Text>
                                                <Text style={{ fontSize: 10, marginTop: 4 }}>
                                                    Lab Result: <Text style={{ color: resultString === 'Positive' ? 'red' : '#333', fontWeight: resultString === 'Positive' ? 'bold' : 'normal' }}>{resultString}</Text>
                                                    {samples.length > 0 && ` (Sample ID: ${samples.map(s => s.sample_id).join(', ')})`}
                                                </Text>
                                            </View>
                                            {/* Photo or Placeholder */}
                                            {item.photo_url ? (
                                                <Image
                                                    src={item.photo_url}
                                                    style={{ width: '30%', height: 60, objectFit: 'cover', borderRadius: 2 }}
                                                />
                                            ) : (
                                                <View style={{ width: '30%', height: 60, backgroundColor: '#f9fafb', justifyContent: 'center', alignItems: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: '#ccc' }}>
                                                    <Text style={{ fontSize: 8, color: '#ccc' }}>[No Photo]</Text>
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                )
                            })
                        )}
                    </View>
                ))}

                <Text style={styles.pageNumber} render={({ pageNumber, totalPages }) => (
                    `${pageNumber} / ${totalPages}`
                )} fixed />
                <Text style={styles.brandFooter} fixed>HazMat Reports - {project.name}</Text>
            </Page>

            {/* Page 4: Disclaimer */}
            <Page size="A4" style={styles.page}>
                <View style={styles.section}>
                    <Text style={styles.header}>4. Limitations & Exclusions</Text>
                    <Text style={styles.text}>
                        This report is intended for the exclusive use of the Client named on the cover page. The findings are based on a visual inspection and sampling of accessible materials at the time of the survey.
                        Hidden or excluded areas (e.g., behind solid walls, beneath concrete slabs) may contain suspect materials not identified in this report.
                        This document does not constitute a guarantee that all hazardous materials have been identified.
                    </Text>
                </View>
                <Text style={styles.pageNumber} render={({ pageNumber, totalPages }) => (
                    `${pageNumber} / ${totalPages}`
                )} fixed />
            </Page>
        </Document>
    )
}
