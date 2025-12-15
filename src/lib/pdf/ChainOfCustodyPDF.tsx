import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer'
import { Database } from '@/types/database.types'

type Project = Database['public']['Tables']['projects']['Row']
type Location = Database['public']['Tables']['locations']['Row']
type Item = Database['public']['Tables']['items']['Row']
type Sample = Database['public']['Tables']['samples']['Row']

export interface ProjectWithSamples extends Project {
    inspector?: Database['public']['Tables']['profiles']['Row'] | null
    samples: (Sample & {
        item: Item & { location: Location | null } | null
    })[]
}

const styles = StyleSheet.create({
    page: { padding: 30, fontFamily: 'Helvetica', fontSize: 10 },
    header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, borderBottom: '2px solid #000', paddingBottom: 10 },
    title: { fontSize: 20, fontWeight: 'bold' },
    subTitle: { fontSize: 12, color: '#444' },
    section: { marginBottom: 10 },
    label: { fontSize: 8, color: '#666', marginBottom: 2 },
    value: { fontSize: 11, marginBottom: 8, fontWeight: 'bold' },

    // Table
    table: { width: '100%', borderTop: '1px solid #000', borderLeft: '1px solid #000', marginTop: 10 },
    row: { flexDirection: 'row', borderBottom: '1px solid #000' },
    headerRow: { backgroundColor: '#f0f0f0', fontWeight: 'bold' },
    cell: { padding: 5, borderRight: '1px solid #000', fontSize: 9 },

    // Columns
    colId: { width: '15%' },
    colMat: { width: '30%' },
    colLoc: { width: '25%' },
    colTat: { width: '15%' }, // Turnaround Time
    colLab: { width: '15%' }, // Lab Use Only

    footer: { position: 'absolute', bottom: 30, left: 30, right: 30, textAlign: 'center', fontSize: 8, color: '#888' },

    signatureBox: {
        marginTop: 40,
        borderTop: '1px solid #000',
        width: '40%',
        paddingTop: 5,
        fontSize: 10
    }
})

export function ChainOfCustodyPDF({ data }: { data: ProjectWithSamples }) {
    return (
        <Document>
            <Page size="A4" style={styles.page}>
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.title}>CHAIN OF CUSTODY</Text>
                        <Text style={styles.subTitle}>Asbestos Bulk Sampling</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.subTitle}>Date: {new Date().toLocaleDateString()}</Text>
                        <Text style={styles.subTitle}>Project ID: {data.id.slice(0, 8).toUpperCase()}</Text>
                    </View>
                </View>

                {/* Client / Project Info */}
                <View style={{ flexDirection: 'row', gap: 40, marginBottom: 20 }}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.section}>PROJECT INFORMATION</Text>
                        <Text style={styles.label}>PROJECT NAME</Text>
                        <Text style={styles.value}>{data.name}</Text>
                        <Text style={styles.label}>ADDRESS</Text>
                        <Text style={styles.value}>{data.address || 'N/A'}</Text>
                    </View>

                    <View style={{ flex: 1 }}>
                        <Text style={styles.section}>INSPECTOR / SUBMITTED BY</Text>
                        <Text style={styles.label}>NAME</Text>
                        <Text style={styles.value}>{data.inspector?.full_name || 'Unknown'}</Text>
                        <Text style={styles.label}>COMPANY</Text>
                        <Text style={styles.value}>{data.inspector?.company_name || 'N/A'}</Text>
                        <Text style={styles.label}>PHONE / EMAIL</Text>
                        <Text style={styles.value}>{data.inspector?.license_number ? `Lic: ${data.inspector.license_number}` : ''}</Text>
                    </View>
                </View>

                {/* Instructions */}
                <View style={{ padding: 10, backgroundColor: '#f9fafb', marginBottom: 10, borderRadius: 4 }}>
                    <Text style={{ fontSize: 9 }}>
                        <Text style={{ fontWeight: 'bold' }}>INSTRUCTIONS TO LAB: </Text>
                        Please analyze samples using PLM EPA 600/R-93/116. Stop at first positive per homogenous area. Email results to inspector.
                    </Text>
                </View>

                {/* Sample Table */}
                <View style={styles.table}>
                    <View style={[styles.row, styles.headerRow]}>
                        <Text style={[styles.cell, styles.colId]}>Sample ID</Text>
                        <Text style={[styles.cell, styles.colMat]}>Material Description</Text>
                        <Text style={[styles.cell, styles.colLoc]}>Location</Text>
                        <Text style={[styles.cell, styles.colTat]}>TAT (Hrs)</Text>
                        <Text style={[styles.cell, styles.colLab]}>Lab Initials</Text>
                    </View>

                    {data.samples.length === 0 ? (
                        <View style={styles.row}>
                            <Text style={[styles.cell, { width: '100%', textAlign: 'center', color: '#666', padding: 20 }]}>
                                No samples recorded for this project yet.
                            </Text>
                        </View>
                    ) : (data.samples.map((sample, i) => (
                        <View key={i} style={styles.row}>
                            <Text style={[styles.cell, styles.colId]}>{sample.sample_id}</Text>
                            <Text style={[styles.cell, styles.colMat]}>{sample.item?.material_description || 'Unknown Item'}</Text>
                            <Text style={[styles.cell, styles.colLoc]}>{sample.item?.location?.name || 'Unknown Location'}</Text>
                            <Text style={[styles.cell, styles.colTat]}>24 Hr</Text>
                            <Text style={[styles.cell, styles.colLab]}></Text>
                        </View>
                    )))}
                </View>

                {/* Signatures */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 40 }}>
                    <View style={{ width: '45%' }}>
                        <Text style={styles.label}>RELINQUISHED BY:</Text>
                        {data.inspector?.signature_url ? (
                            // eslint-disable-next-line jsx-a11y/alt-text
                            <img src={data.inspector.signature_url} style={{ height: 30, marginBottom: 5 }} />
                        ) : <View style={{ height: 35 }} />}
                        <View style={{ borderTop: '1px solid #000' }}>
                            <Text style={{ fontSize: 8, marginTop: 4 }}>Signature / Date</Text>
                        </View>
                    </View>

                    <View style={{ width: '45%' }}>
                        <Text style={styles.label}>RECEIVED BY (LAB):</Text>
                        <View style={{ height: 35 }} />
                        <View style={{ borderTop: '1px solid #000' }}>
                            <Text style={{ fontSize: 8, marginTop: 4 }}>Signature / Date / Time</Text>
                        </View>
                    </View>
                </View>

                <Text style={styles.footer} fixed>
                    Page 1 of 1 · Generated by HazMat Reports
                </Text>
            </Page>
        </Document>
    )
}
