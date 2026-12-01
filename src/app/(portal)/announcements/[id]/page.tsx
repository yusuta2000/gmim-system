import { AnnouncementRecord } from '@/features/announcements/components/announcement-record-page'

// An announcement's own address: mail and notifications link here.
export default async function AnnouncementRecordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <AnnouncementRecord id={id} />
}
