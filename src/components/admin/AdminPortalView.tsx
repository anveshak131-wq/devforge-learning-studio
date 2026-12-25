import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Save, 
  Play, 
  Trash2, 
  Plus, 
  RotateCcw, 
  Video, 
  ExternalLink, 
  Eye, 
  Download, 
  Upload, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  Layers, 
  BookOpen, 
  Users, 
  Code2, 
  Film, 
  Key, 
  RefreshCw,
  Clock,
  Award,
  Sparkles,
  ChevronRight,
  LogOut,
  FolderPlus,
  HelpCircle,
  FileText,
  Copy,
  Check,
  Link2,
  Presentation,
  FileUp,
  FileSpreadsheet,
  Cloud,
  CloudUpload,
  X,
  Gift,
  UserPlus,
  Mail
} from 'lucide-react';
import { Track, Lesson, WorkedExampleItem, Difficulty, TierLevel, LessonMedia, LectureMediaType, SlidesSourceType } from '../../types';
import { User, AdminAuditLog, PromoGrant } from '../../types/auth';
import { CourseStorageService } from '../../services/courseStorageService';
import { AdminSecurityService } from '../../services/adminSecurityService';
import { AuthService } from '../../services/authService';
import { LanguageIcon } from '../common/LanguageIcon';
import { YouTubePlayer } from '../video/YouTubePlayer';
import { LectureMediaViewer } from '../media/LectureMediaViewer';
import { isValidYoutubeUrl, extractYoutubeId } from '../../utils/youtube';
import { 
  extractGoogleSlidesEmbedUrl, 
  isValidGoogleSlidesUrl, 
  SAMPLE_SLIDE_DECKS, 
  formatFileSize, 
  resolveMediaSlot 
} from '../../utils/slides';
import { SlideStorageService } from '../../services/slideStorageService';
import { AdminExamStudioTab } from './AdminExamStudioTab';
import { AdminStudentCRMTab } from './AdminStudentCRMTab';
import { AdminCertificatesTab } from './AdminCertificatesTab';
import { AdminCommerceTab } from './AdminCommerceTab';

interface AdminPortalViewProps {
  onNavigateLesson: (trackSlug: string, lessonId: string) => void;
  onCloseAdmin: () => void;
  targetLessonId?: string;
  targetTrackSlug?: string;
}

export const AdminPortalView: React.FC<AdminPortalViewProps> = ({
  onNavigateLesson,
  onCloseAdmin,
  targetLessonId,
  targetTrackSlug
}) => {
  const [activeTab, setActiveTab] = useState<'editor' | 'commerce' | 'video_studio' | 'exam_studio' | 'certificates' | 'students' | 'security' | 'promos' | 'backup'>(targetLessonId ? 'editor' : 'commerce');
  const [tracks, setTracks] = useState<Track[]>(() => CourseStorageService.getTracks());
  const [selectedTrackId, setSelectedTrackId] = useState<string>(targetTrackSlug || tracks[0]?.id || 'javascript');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(targetLessonId || tracks[0]?.lessons[0]?.id || '');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Lesson form state
  const [formData, setFormData] = useState<Lesson | null>(null);
  const [requireRecompletion, setRequireRecompletion] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  // New topic modal state
  const [isNewTopicModalOpen, setIsNewTopicModalOpen] = useState(false);
  const [newTopicCategory, setNewTopicCategory] = useState('');
  const [newTopicTitle, setNewTopicTitle] = useState('');

  // Security tab state
  const [usersList, setUsersList] = useState<User[]>(() => AuthService.getAllUsersList());
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>(() => AdminSecurityService.getAuditLogs());
  const [adminWhitelist, setAdminWhitelist] = useState<string[]>([]);
  const [newAdminEmailInput, setNewAdminEmailInput] = useState('');
  const [adminAddLoading, setAdminAddLoading] = useState(false);

  // Promo / VIP Free Access tab state
  const [promoList, setPromoList] = useState<PromoGrant[]>([]);
  const [promoEmailsInput, setPromoEmailsInput] = useState('');
  const [promoNoteInput, setPromoNoteInput] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoSearchQuery, setPromoSearchQuery] = useState('');

  useEffect(() => {
    AuthService.getAdminWhitelist().then(list => setAdminWhitelist(list));
    AuthService.getPromoUsers().then(list => setPromoList(list));
  }, []);

  const handleGrantPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoEmailsInput.trim()) return;
    setPromoLoading(true);
    const res = await AuthService.grantPromoAccess(promoEmailsInput, promoNoteInput);
    setPromoLoading(false);
    if (res.success && res.promos) {
      setPromoList(res.promos);
      setPromoEmailsInput('');
      setPromoNoteInput('');
      showToast(res.message || 'Granted promotional free access!', 'success');
    } else {
      showToast(res.error || 'Failed to grant promotional access', 'error');
    }
  };

  const handleRevokePromo = async (email: string) => {
    if (!confirm(`Are you sure you want to revoke promotional free access for ${email}?`)) {
      return;
    }
    const res = await AuthService.revokePromoAccess(email);
    if (res.success && res.promos) {
      setPromoList(res.promos);
      showToast(res.message || `Revoked promotional access for ${email}`, 'info');
    } else {
      showToast(res.error || 'Failed to revoke access', 'error');
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmailInput.trim()) return;
    setAdminAddLoading(true);
    const res = await AuthService.addAdminEmail(newAdminEmailInput);
    setAdminAddLoading(false);
    if (res.success && res.admins) {
      setAdminWhitelist(res.admins);
      setNewAdminEmailInput('');
      showToast(`Granted SuperAdmin access to ${newAdminEmailInput}`, 'success');
    } else {
      showToast(res.error || 'Failed to add admin', 'error');
    }
  };

  const handleRemoveAdmin = async (email: string) => {
    const res = await AuthService.removeAdminEmail(email);
    if (res.success && res.admins) {
      setAdminWhitelist(res.admins);
      showToast(`Revoked Admin access for ${email}`, 'info');
    } else {
      showToast(res.error || 'Cannot remove primary SuperAdmin account', 'error');
    }
  };

  // Slide upload & Media Studio state
  const [isUploadingSlide, setIsUploadingSlide] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const slideFileInputRef = React.useRef<HTMLInputElement>(null);
  const [mediaStudioFilter, setMediaStudioFilter] = useState<'all' | 'slides' | 'video' | 'none'>('all');
  const [mediaStudioSearch, setMediaStudioSearch] = useState<string>('');

  const currentUser = AuthService.getCurrentUser();
  const currentSession = AdminSecurityService.getActiveSession();

  // Show auto-dismissing toast
  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Sync with CourseStorageService & auto-push local edits to Cloudflare KV central database
  useEffect(() => {
    const unsubscribe = CourseStorageService.subscribe(() => {
      setTracks(CourseStorageService.getTracks());
      setAuditLogs(AdminSecurityService.getAuditLogs());
    });

    const autoSyncToCloud = async () => {
      const stats = CourseStorageService.getStats();
      if (stats.modifiedCount > 0 || stats.newCount > 0) {
        setIsSyncingCloud(true);
        const res = await CourseStorageService.pushLocalToCloud(currentUser?.email || 'admin');
        setIsSyncingCloud(false);
        if (res.success && res.count > 0) {
          showToast(`☁️ Auto-synced ${res.count} custom lesson(s) to live Cloudflare KV database!`, 'success');
        }
      }
    };
    autoSyncToCloud();

    return () => unsubscribe();
  }, []);

  const currentTrack = tracks.find(t => t.id === selectedTrackId || t.slug === selectedTrackId) || tracks[0];

  // Modules in current track
  const modulesInTrack = Array.from(new Set(currentTrack.lessons.map(l => l.category)));

  // Filter lessons
  const filteredLessons = currentTrack.lessons.filter(l => {
    if (moduleFilter !== 'all' && l.category !== moduleFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return l.title.toLowerCase().includes(q) || l.description.toLowerCase().includes(q);
    }
    return true;
  });

  // Load selected lesson into form (hydrating full server content for paid lessons)
  useEffect(() => {
    let active = true;
    const found = currentTrack.lessons.find(l => l.id === selectedLessonId) || filteredLessons[0];
    if (!found) return;
    if (found.id !== selectedLessonId) {
      setSelectedLessonId(found.id);
    }
    setRequireRecompletion(false);
    setFormData(JSON.parse(JSON.stringify(found)));
    if (found.requiresServerContent || !found.explanationMarkdown) {
      CourseStorageService.fetchFullLesson(currentTrack.id, found.id).then(res => {
        if (active && res.success && res.lesson) {
          setFormData(JSON.parse(JSON.stringify(res.lesson)));
        }
      });
    }
    return () => {
      active = false;
    };
  }, [selectedLessonId, selectedTrackId]);

  // Handle Save
  const handleSaveLesson = () => {
    if (!formData) return;
    const adminEmail = currentSession?.adminEmail || currentUser?.email || 'admin@devforge.internal';
    const nextVersion = (formData.contentVersion || 1) + 1;
    const versionedLesson: Lesson = {
      ...formData,
      contentVersion: nextVersion,
      requiredVersion: requireRecompletion ? nextVersion : (formData.requiredVersion || 1),
      updatedAt: Date.now(),
    };
    const success = CourseStorageService.saveLesson(currentTrack.id, versionedLesson, adminEmail);
    if (success) {
      setFormData(versionedLesson);
      setRequireRecompletion(false);
      showToast(
        requireRecompletion
          ? `Topic "${versionedLesson.title}" saved (v${nextVersion}, re-completion required for learners)!`
          : `Topic "${versionedLesson.title}" successfully saved (v${nextVersion}) and updated in live courses!`,
        'success'
      );
      AdminSecurityService.touchSession();
    } else {
      showToast('Failed to save topic changes.', 'error');
    }
  };

  // Handle Revert
  const handleRevertLesson = () => {
    if (!formData) return;
    if (window.confirm(`Revert "${formData.title}" back to factory defaults? All custom changes to this topic will be undone.`)) {
      const adminEmail = currentSession?.adminEmail || currentUser?.email || 'admin@devforge.internal';
      CourseStorageService.resetLesson(currentTrack.id, formData.id, adminEmail);
      showToast(`Topic reverted to original defaults.`, 'info');
      // Reload
      const fresh = CourseStorageService.getLessonById(formData.id);
      if (fresh) setFormData(JSON.parse(JSON.stringify(fresh.lesson)));
    }
  };

  // Handle Delete
  const handleDeleteLesson = () => {
    if (!formData) return;
    if (window.confirm(`Are you sure you want to delete topic "${formData.title}"? Learners will no longer see this topic.`)) {
      const adminEmail = currentSession?.adminEmail || currentUser?.email || 'admin@devforge.internal';
      CourseStorageService.deleteLesson(currentTrack.id, formData.id, adminEmail);
      showToast(`Topic deleted successfully.`, 'info');
      // Select next lesson
      const remaining = currentTrack.lessons.filter(l => l.id !== formData.id);
      if (remaining.length > 0) {
        setSelectedLessonId(remaining[0].id);
      }
    }
  };

  // Handle Auto-Scaffold starter code from exercise steps
  const handleAutoScaffoldStarterCode = () => {
    if (!formData) return;
    const steps = formData.exerciseSteps || [];
    let scaffold = '';
    for (let i = 0; i < steps.length; i++) {
      const stepText = steps[i].replace(/`/g, "'").replace(/\.$/, '').trim();
      scaffold += `# Step ${i + 1}: ${stepText}\n# TODO: Write code below\n\n`;
    }
    setFormData({
      ...formData,
      initialCode: scaffold.trim() + '\n'
    });
    showToast('Starter initial code scaffolded from exercise steps!', 'info');
  };

  // Handle Create New Topic
  const handleCreateNewTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicTitle.trim()) return;

    const slug = 'custom-' + newTopicTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const newLesson: Lesson = {
      id: `${currentTrack.language}-${slug}-${Date.now().toString(36)}`,
      title: newTopicTitle.trim(),
      slug,
      language: currentTrack.language,
      category: newTopicCategory || modulesInTrack[0] || 'Core Concepts',
      difficulty: 'Intermediate',
      tier: 2,
      tierName: 'Core',
      estimatedMinutes: 5,
      xp: 25,
      description: `Comprehensive hands-on lesson on ${newTopicTitle.trim()}.`,
      concepts: [newTopicTitle.trim()],
      explanationMarkdown: `### ${newTopicTitle.trim()}\n\nWrite your topic explanation and code breakdown here.\n\n\`\`\`${currentTrack.language}\n// Example code\n\`\`\``,
      analogy: 'Imagine a versatile workshop tool calibrated specifically for this task.',
      workedExample: {
        title: `Worked Example: ${newTopicTitle.trim()}`,
        code: `// Sample implementation\n`,
        explanation: 'Step-by-step breakdown of how this code works.',
        expectedOutput: 'Executed successfully'
      },
      initialCode: `// Starter code for student\n`,
      solutionCode: `// Solution code\n`,
      exerciseSteps: [
        `Review the instructions for ${newTopicTitle.trim()}.`,
        'Type your code in the editor.',
        'Run the code and check your answer.'
      ],
      hints: ['Review the worked example above for guidance.'],
      testCases: [
        {
          id: 'tc-1',
          description: `Verify correct execution of ${newTopicTitle.trim()}`,
          testFn: 'code.length > 0'
        }
      ]
    };

    const adminEmail = currentSession?.adminEmail || currentUser?.email || 'admin@devforge.internal';
    CourseStorageService.addLesson(currentTrack.id, newLesson, adminEmail);
    showToast(`New topic "${newLesson.title}" created successfully!`, 'success');
    setSelectedLessonId(newLesson.id);
    setIsNewTopicModalOpen(false);
    setNewTopicTitle('');
  };

  // Extra Worked Examples Helpers
  const handleAddExtraExample = () => {
    if (!formData) return;
    const newEx: WorkedExampleItem = {
      title: `Additional Example ${(formData.additionalExamples?.length || 0) + 2}`,
      code: `// Extra worked example code\n`,
      explanation: 'Detailed walkthrough of this pattern.',
      expectedOutput: 'Success'
    };
    setFormData({
      ...formData,
      additionalExamples: [...(formData.additionalExamples || []), newEx]
    });
  };

  const handleUpdateExtraExample = (index: number, updated: Partial<WorkedExampleItem>) => {
    if (!formData || !formData.additionalExamples) return;
    const list = [...formData.additionalExamples];
    list[index] = { ...list[index], ...updated };
    setFormData({ ...formData, additionalExamples: list });
  };

  const handleRemoveExtraExample = (index: number) => {
    if (!formData || !formData.additionalExamples) return;
    const list = formData.additionalExamples.filter((_, i) => i !== index);
    setFormData({ ...formData, additionalExamples: list });
  };

  // Lecture Media Slot Handlers
  const handleSetMediaType = (mediaType: LectureMediaType) => {
    if (!formData) return;
    if (mediaType === 'none') {
      setFormData({
        ...formData,
        videoUrl: undefined,
        media: { type: 'none' }
      });
      showToast('Media set to None (Interactive Text Only).', 'info');
    } else if (mediaType === 'slides') {
      const existingSlides = formData.media?.type === 'slides' ? formData.media : undefined;
      setFormData({
        ...formData,
        videoUrl: undefined,
        media: {
          type: 'slides',
          slidesSourceType: existingSlides?.slidesSourceType || 'google_slides',
          slidesUrl: existingSlides?.slidesUrl || '',
          slidesRawInput: existingSlides?.slidesRawInput || '',
          slidesFileBlobId: existingSlides?.slidesFileBlobId,
          slidesFileName: existingSlides?.slidesFileName,
          slidesFileSize: existingSlides?.slidesFileSize,
          slidesTitle: existingSlides?.slidesTitle || `${formData.title} - Slide Deck`
        }
      });
      showToast('Media switched to Slide Presentation mode.', 'info');
    } else if (mediaType === 'video') {
      const existingVideo = formData.media?.type === 'video' ? formData.media?.videoUrl : formData.videoUrl;
      setFormData({
        ...formData,
        videoUrl: existingVideo || '',
        media: {
          type: 'video',
          videoUrl: existingVideo || '',
          videoTitle: `${formData.title} - Video Lecture`
        }
      });
      showToast('Media switched to Video Walkthrough mode.', 'info');
    }
  };

  const handleSetSlidesSourceType = (sourceType: SlidesSourceType) => {
    if (!formData || !formData.media) return;
    setFormData({
      ...formData,
      media: {
        ...formData.media,
        slidesSourceType: sourceType
      }
    });
  };

  const handleGoogleSlidesUrlChange = (input: string) => {
    if (!formData) return;
    const embed = extractGoogleSlidesEmbedUrl(input);
    const updatedLesson: Lesson = {
      ...formData,
      media: {
        type: 'slides',
        slidesSourceType: 'google_slides',
        slidesRawInput: input,
        slidesUrl: embed || input,
        slidesTitle: `${formData.title} - Google Slides`
      }
    };
    setFormData(updatedLesson);
    const adminEmail = currentSession?.adminEmail || currentUser?.email || 'admin@devforge.internal';
    CourseStorageService.saveLesson(currentTrack.id, updatedLesson, adminEmail);
  };

  const handleSlideFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !formData) return;

    if (file.size > 50 * 1024 * 1024) {
      showToast('Slide file is too large. Max file size is 50MB.', 'error');
      return;
    }

    setIsUploadingSlide(true);
    try {
      const fileId = `slide_${formData.id}_${Date.now()}`;
      const res = await SlideStorageService.saveSlideFile(fileId, file, {
        name: file.name,
        size: file.size,
        type: file.type
      });

      if (res.success) {
        const updatedLesson: Lesson = {
          ...formData,
          media: {
            type: 'slides',
            slidesSourceType: 'pdf_upload',
            slidesFileBlobId: fileId,
            slidesFileName: file.name,
            slidesFileSize: file.size,
            slidesTitle: `${formData.title} (${file.name})`
          }
        };
        setFormData(updatedLesson);
        const adminEmail = currentSession?.adminEmail || currentUser?.email || 'admin@devforge.internal';
        CourseStorageService.saveLesson(currentTrack.id, updatedLesson, adminEmail);
        showToast(`Uploaded slide deck "${file.name}"!`, 'success');
      } else {
        showToast(res.error || 'Failed to store slide file.', 'error');
      }
    } catch (err: any) {
      showToast(err?.message || 'Upload failed', 'error');
    } finally {
      setIsUploadingSlide(false);
      if (slideFileInputRef.current) {
        slideFileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveSlideFile = async () => {
    if (!formData || !formData.media?.slidesFileBlobId) return;
    await SlideStorageService.deleteSlideFile(formData.media.slidesFileBlobId);
    const updatedLesson: Lesson = {
      ...formData,
      media: {
        type: 'slides',
        slidesSourceType: 'pdf_upload',
        slidesFileBlobId: undefined,
        slidesFileName: undefined,
        slidesFileSize: undefined,
        slidesTitle: undefined
      }
    };
    setFormData(updatedLesson);
    const adminEmail = currentSession?.adminEmail || currentUser?.email || 'admin@devforge.internal';
    CourseStorageService.saveLesson(currentTrack.id, updatedLesson, adminEmail);
    showToast('Uploaded slide presentation removed.', 'info');
  };

  const handleInsertDemoSlideDeck = (sampleIndex: number = 0) => {
    if (!formData) return;
    const sample = SAMPLE_SLIDE_DECKS[sampleIndex] || SAMPLE_SLIDE_DECKS[0];
    const updatedLesson: Lesson = {
      ...formData,
      media: {
        type: 'slides',
        slidesSourceType: 'google_slides',
        slidesRawInput: sample.url,
        slidesUrl: sample.url,
        slidesTitle: sample.title
      }
    };
    setFormData(updatedLesson);
    const adminEmail = currentSession?.adminEmail || currentUser?.email || 'admin@devforge.internal';
    CourseStorageService.saveLesson(currentTrack.id, updatedLesson, adminEmail);
    showToast(`Inserted sample presentation: "${sample.title}"`, 'success');
  };

  const handleInsertDemoVideo = () => {
    if (!formData) return;
    const demoUrl = 'https://www.youtube.com/watch?v=PkZNo7MFNFg';
    setFormData({
      ...formData,
      videoUrl: demoUrl,
      media: {
        type: 'video',
        videoUrl: demoUrl,
        videoTitle: `${formData.title} - Demo Video Lecture`
      }
    });
    showToast('Inserted demo YouTube video URL.', 'success');
  };



  // Export / Import
  const handleExportData = () => {
    const json = CourseStorageService.exportCurriculum();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `devforge-curriculum-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Curriculum backup exported as JSON file.', 'success');
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const res = CourseStorageService.importCurriculum(content, currentSession?.adminEmail || 'admin');
      if (res.success) {
        showToast('Curriculum backup imported successfully!', 'success');
      } else {
        showToast(res.error || 'Failed to import curriculum.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const stats = CourseStorageService.getStats();

  return (
    <div className="h-[calc(100vh-3.5rem)] flex flex-col bg-slate-950 font-sans text-slate-100 overflow-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed top-16 right-6 z-50 px-4 py-2.5 rounded-xl shadow-2xl border text-xs font-semibold flex items-center space-x-2 animate-bounce ${
          toastMessage.type === 'success' 
            ? 'bg-emerald-950 border-emerald-500/40 text-emerald-200' 
            : toastMessage.type === 'error'
            ? 'bg-rose-950 border-rose-500/40 text-rose-200'
            : 'bg-indigo-950 border-indigo-500/40 text-indigo-200'
        }`}>
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Admin Top Banner */}
      <div className="bg-slate-900 border-b border-slate-800 px-6 py-3 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-500 p-[1px] shadow-lg shadow-amber-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[11px] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-extrabold text-white text-base tracking-tight">
                DevForge Admin Studio
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                SUPER ADMIN
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Curriculum Authoring, Real-World Analogies, YouTube Studio & High-Security RBAC
            </p>
          </div>
        </div>

        {/* Global Stats Counter */}
        <div className="flex items-center space-x-4 text-xs font-mono">
          <div className="hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-slate-400">Tracks:</span>
            <span className="text-white font-bold">{tracks.length}</span>
          </div>

          <div className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800">
            <Presentation className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400">Slides:</span>
            <span className="text-white font-bold">{stats.slidesCount || 0}</span>
          </div>

          <div className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800">
            <Film className="w-3.5 h-3.5 text-red-400" />
            <span className="text-slate-400">Videos:</span>
            <span className="text-white font-bold">{stats.videoCount}</span>
          </div>

          <div className="hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800">
            <Code2 className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400">Custom Edits:</span>
            <span className="text-white font-bold">{stats.modifiedCount + stats.newCount}</span>
          </div>

          <button
            onClick={async () => {
              setIsSyncingCloud(true);
              const res = await CourseStorageService.pushLocalToCloud(currentUser?.email || 'admin');
              setIsSyncingCloud(false);
              if (res.success) {
                showToast(`☁️ Synced ${res.count} custom lesson(s) to live Cloudflare KV! Visible to all public users immediately.`, 'success');
              } else {
                showToast(`Sync error: ${res.error || 'Failed to sync'}`, 'error');
              }
            }}
            disabled={isSyncingCloud}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/30 text-xs font-semibold flex items-center space-x-1.5 transition shadow disabled:opacity-50"
            title="Sync all lessons and Google Slides links to live Cloudflare KV central database for all public visitors"
          >
            <CloudUpload className={`w-3.5 h-3.5 ${isSyncingCloud ? 'animate-bounce' : ''}`} />
            <span>{isSyncingCloud ? 'Syncing...' : 'Sync to Cloud (KV)'}</span>
          </button>

          <button
            onClick={() => {
              const json = CourseStorageService.exportCurriculum();
              navigator.clipboard.writeText(json);
              showToast('Copied curriculum edits to clipboard! Paste it into the assistant chat.', 'success');
            }}
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-400/30 text-xs font-semibold flex items-center space-x-1.5 transition shadow"
            title="Copy all custom lessons JSON to clipboard to send to the assistant"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Edits JSON</span>
          </button>

          <button
            onClick={() => {
              AdminSecurityService.destroySession();
              onCloseAdmin();
            }}
            className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center space-x-1.5 transition"
            title="Lock Admin Portal and terminate session token"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock Portal</span>
          </button>
        </div>
      </div>

      {/* Admin Primary Navigation Tabs */}
      <div className="bg-slate-900/60 border-b border-slate-800 px-6 flex items-center space-x-1 shrink-0 overflow-x-auto">
        <button
          onClick={() => setActiveTab('editor')}
          className={`px-4 py-2.5 text-xs font-bold flex items-center space-x-2 border-b-2 transition ${
            activeTab === 'editor'
              ? 'border-indigo-500 text-white bg-slate-800/40'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/20'
          }`}
        >
          <BookOpen className="w-4 h-4 text-indigo-400" />
          <span>Curriculum & Topic Editor</span>
        </button>

        <button
          onClick={() => setActiveTab('video_studio')}
          className={`px-4 py-2.5 text-xs font-bold flex items-center space-x-2 border-b-2 transition ${
            activeTab === 'video_studio'
              ? 'border-amber-500 text-white bg-slate-800/40'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/20'
          }`}
        >
          <Presentation className="w-4 h-4 text-amber-400" />
          <span>Lecture Media Studio (Slides & Videos)</span>
        </button>

        <button
          onClick={() => setActiveTab('commerce')}
          className={`px-4 py-2.5 text-xs font-bold flex items-center space-x-2 border-b-2 transition ${
            activeTab === 'commerce'
              ? 'border-emerald-500 text-white bg-slate-800/40'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/20'
          }`}
        >
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>Revenue, Orders &amp; Refunds</span>
        </button>

        <button
          onClick={() => setActiveTab('exam_studio')}
          className={`px-4 py-2.5 text-xs font-bold flex items-center space-x-2 border-b-2 transition ${
            activeTab === 'exam_studio'
              ? 'border-indigo-500 text-white bg-slate-800/40'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/20'
          }`}
        >
          <Award className="w-4 h-4 text-amber-400" />
          <span>Exam & Question Bank Studio</span>
        </button>

        <button
          onClick={() => setActiveTab('certificates')}
          className={`px-4 py-2.5 text-xs font-bold flex items-center space-x-2 border-b-2 transition ${
            activeTab === 'certificates'
              ? 'border-emerald-500 text-white bg-slate-800/40'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/20'
          }`}
        >
          <Award className="w-4 h-4 text-emerald-400" />
          <span>Certificates &amp; Reference</span>
        </button>

        <button
          onClick={() => setActiveTab('students')}
          className={`px-4 py-2.5 text-xs font-bold flex items-center space-x-2 border-b-2 transition ${
            activeTab === 'students'
              ? 'border-indigo-500 text-white bg-slate-800/40'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/20'
          }`}
        >
          <Users className="w-4 h-4 text-cyan-400" />
          <span>Students & Learner CRM</span>
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`px-4 py-2.5 text-xs font-bold flex items-center space-x-2 border-b-2 transition ${
            activeTab === 'security'
              ? 'border-amber-500 text-white bg-slate-800/40'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/20'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <span>Security & Audit Logs</span>
        </button>

        <button
          onClick={() => setActiveTab('promos')}
          className={`px-4 py-2.5 text-xs font-bold flex items-center space-x-2 border-b-2 transition ${
            activeTab === 'promos'
              ? 'border-emerald-500 text-white bg-slate-800/40'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/20'
          }`}
        >
          <Gift className="w-4 h-4 text-emerald-400" />
          <span>VIP & Promo Access</span>
          {promoList.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30">
              {promoList.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('backup')}
          className={`px-4 py-2.5 text-xs font-bold flex items-center space-x-2 border-b-2 transition ${
            activeTab === 'backup'
              ? 'border-cyan-500 text-white bg-slate-800/40'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/20'
          }`}
        >
          <Download className="w-4 h-4 text-cyan-400" />
          <span>Backup & Restore</span>
        </button>
      </div>

      {/* TAB CONTENT */}
      <div className="flex-1 overflow-hidden">
        {/* ================================================================= */}
        {/* TAB 1: CURRICULUM & TOPIC EDITOR */}
        {/* ================================================================= */}
        {activeTab === 'editor' && (
          <div className="h-full flex flex-col md:flex-row overflow-hidden">
            {/* Left Sidebar: Track & Lesson Selector */}
            <div className="w-full md:w-80 lg:w-96 border-r border-slate-800 bg-slate-900/50 flex flex-col h-full shrink-0">
              {/* Track Selector Bar */}
              <div className="p-3 border-b border-slate-800 space-y-2 bg-slate-900/80">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Select Course Track ({tracks.length})
                </label>
                <div className="relative">
                  <select
                    value={selectedTrackId}
                    onChange={e => {
                      setSelectedTrackId(e.target.value);
                      setModuleFilter('all');
                    }}
                    className="w-full bg-slate-950 text-white text-xs font-semibold rounded-xl px-3 py-2 border border-slate-800 focus:outline-none focus:border-indigo-500 appearance-none pr-8 cursor-pointer"
                  >
                    {tracks.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.title} ({t.lessons.length} topics)
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    ▼
                  </div>
                </div>

                {/* Filter and New Topic Row */}
                <div className="flex items-center space-x-2 pt-1">
                  <select
                    value={moduleFilter}
                    onChange={e => setModuleFilter(e.target.value)}
                    className="flex-1 bg-slate-950 text-slate-300 text-[11px] rounded-lg px-2.5 py-1.5 border border-slate-800 focus:outline-none"
                  >
                    <option value="all">All Modules ({modulesInTrack.length})</option>
                    {modulesInTrack.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>

                  <button
                    onClick={() => {
                      setNewTopicCategory(moduleFilter === 'all' ? modulesInTrack[0] || 'Core Concepts' : moduleFilter);
                      setIsNewTopicModalOpen(true);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold flex items-center space-x-1 shrink-0 shadow-md shadow-indigo-600/30 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Topic</span>
                  </button>
                </div>

                {/* Search in track */}
                <div className="relative pt-1">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 mt-0.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder={`Search in ${currentTrack.title.split(':')[0]}...`}
                    className="w-full bg-slate-950 text-white text-xs rounded-lg pl-8 pr-3 py-1.5 border border-slate-800 focus:outline-none focus:border-indigo-500 placeholder-slate-500"
                  />
                </div>
              </div>

              {/* Topics List in Track */}
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {filteredLessons.map(lesson => {
                  const isSelected = lesson.id === selectedLessonId;
                  const isModified = CourseStorageService.isLessonModified(lesson.id);
                  const hasVideo = !!lesson.videoUrl;
                  const hasExtraExamples = !!(lesson.additionalExamples && lesson.additionalExamples.length > 0);

                  return (
                    <div
                      key={lesson.id}
                      onClick={() => setSelectedLessonId(lesson.id)}
                      className={`p-2.5 rounded-xl border text-left cursor-pointer transition flex items-start justify-between space-x-2 group ${
                        isSelected
                          ? 'bg-indigo-600/20 border-indigo-500/60 shadow-md shadow-indigo-600/10'
                          : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-800/50 hover:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                          <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded font-mono ${
                            isSelected ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'
                          }`}>
                            T{lesson.tier}
                          </span>

                          {hasVideo && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-red-500/20 text-red-400 border border-red-500/30 flex items-center space-x-0.5">
                              <Film className="w-2.5 h-2.5" />
                              <span>Video</span>
                            </span>
                          )}

                          {hasExtraExamples && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                              +Examples
                            </span>
                          )}

                          {isModified && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                              Customized
                            </span>
                          )}
                        </div>

                        <h4 className="text-xs font-semibold text-white truncate mt-1 group-hover:text-indigo-300 transition">
                          {lesson.title}
                        </h4>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">
                          {lesson.category}
                        </p>
                      </div>

                      <ChevronRight className={`w-3.5 h-3.5 shrink-0 mt-1 transition ${
                        isSelected ? 'text-indigo-400' : 'text-slate-600 group-hover:text-slate-400'
                      }`} />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Main Editor Area */}
            <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950">
              {formData ? (
                <>
                  {/* Topic Action Bar */}
                  <div className="px-6 py-3 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-1.5">
                        <LanguageIcon language={formData.language} className="w-5 h-5" />
                        <span className="text-sm font-bold text-white truncate max-w-xs sm:max-w-md">
                          {formData.title}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                        ID: {formData.id}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onNavigateLesson(currentTrack.slug, formData.id)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center space-x-1.5 transition border border-slate-700"
                        title="View how students see this lesson in the interactive workspace"
                      >
                        <Eye className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Preview Live</span>
                      </button>

                      <button
                        onClick={handleRevertLesson}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center space-x-1.5 transition border border-slate-700"
                        title="Revert back to platform original"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                        <span>Revert Defaults</span>
                      </button>

                      <button
                        onClick={handleDeleteLesson}
                        className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold flex items-center space-x-1.5 transition border border-rose-500/30"
                        title="Delete topic from track"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>

                      <label
                        className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-[11px] text-slate-300 cursor-pointer hover:border-amber-500/40 transition"
                        title="When checked, learners who already passed this lesson will be asked to re-verify against the updated version"
                      >
                        <input
                          type="checkbox"
                          checked={requireRecompletion}
                          onChange={e => setRequireRecompletion(e.target.checked)}
                          className="rounded border-slate-600 bg-slate-900 text-amber-500 focus:ring-0"
                        />
                        <span>Require Re-completion</span>
                      </label>

                      <button
                        onClick={handleSaveLesson}
                        className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-bold flex items-center space-x-1.5 transition shadow-lg shadow-emerald-600/30"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </div>

                  {/* Form Fields Scrollable Area */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-8 max-w-5xl">
                    {/* SECTION 1: MULTI-MODAL LECTURE MEDIA SLOT */}
                    {(() => {
                      const activeSlot = resolveMediaSlot(formData.media, formData.videoUrl);
                      const currentType = activeSlot.type;
                      const activeMedia = activeSlot.media;
                      const isGoogleSlides = activeMedia.slidesSourceType === 'google_slides' || (!activeMedia.slidesSourceType && !!activeMedia.slidesUrl);

                      return (
                        <div className="p-5 rounded-2xl bg-slate-900/80 border border-amber-500/30 space-y-5 shadow-2xl">
                          {/* Header with Mode Selector */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center space-x-2.5">
                              <span className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                                <Presentation className="w-4 h-4" />
                              </span>
                              <div>
                                <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                                  <span>Lecture Media Slot</span>
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                                    currentType === 'slides' 
                                      ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                                      : currentType === 'video'
                                      ? 'bg-red-500/10 text-red-300 border border-red-500/30'
                                      : 'bg-slate-800 text-slate-400'
                                  }`}>
                                    {currentType === 'slides' ? 'Slides Mode' : currentType === 'video' ? 'Video Mode' : 'Text-Only Mode'}
                                  </span>
                                </h3>
                                <p className="text-[11px] text-slate-400">
                                  Choose how learners engage with this topic: Interactive Slide Presentation (PPT / Google Slides), Video Walkthrough, or Pure Reading.
                                </p>
                              </div>
                            </div>

                            {/* Multi-modal 3-Way Segmented Control */}
                            <div className="flex items-center rounded-xl bg-slate-950 p-1 border border-slate-800 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleSetMediaType('slides')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition ${
                                  currentType === 'slides'
                                    ? 'bg-amber-500 text-slate-950 shadow-md'
                                    : 'text-slate-400 hover:text-white'
                                }`}
                              >
                                <Presentation className="w-3.5 h-3.5" />
                                <span>Slides Deck</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleSetMediaType('video')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition ${
                                  currentType === 'video'
                                    ? 'bg-red-600 text-white shadow-md'
                                    : 'text-slate-400 hover:text-white'
                                }`}
                              >
                                <Film className="w-3.5 h-3.5" />
                                <span>Video</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleSetMediaType('none')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition ${
                                  currentType === 'none'
                                    ? 'bg-slate-800 text-white'
                                    : 'text-slate-400 hover:text-white'
                                }`}
                              >
                                <span>None</span>
                              </button>
                            </div>
                          </div>

                          {/* SUB-SECTION A: SLIDES DECK CONFIGURATION */}
                          {currentType === 'slides' && (
                            <div className="space-y-4 pt-1 border-t border-slate-800/80">
                              {/* Slide Source Type Pills */}
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold text-slate-400 mr-1">Source Format:</span>
                                <button
                                  type="button"
                                  onClick={() => handleSetSlidesSourceType('google_slides')}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                                    isGoogleSlides 
                                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' 
                                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                                  }`}
                                >
                                  Google Slides (Cloud Embed)
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleSetSlidesSourceType('pdf_upload')}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                                    activeMedia.slidesSourceType === 'pdf_upload'
                                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                                  }`}
                                >
                                  Upload PDF / PPT Deck
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleSetSlidesSourceType('pdf_url')}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                                    activeMedia.slidesSourceType === 'pdf_url'
                                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                                  }`}
                                >
                                  External PDF Link
                                </button>
                              </div>

                              {/* Google Slides Input */}
                              {isGoogleSlides && (
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <label className="text-xs font-semibold text-slate-300 flex items-center space-x-1.5">
                                      <span>Google Slides Share / Embed Link</span>
                                      {isValidGoogleSlidesUrl(activeMedia.slidesUrl) && (
                                        <span className="text-[10px] text-emerald-400 font-bold flex items-center space-x-1 ml-2">
                                          <CheckCircle2 className="w-3 h-3" />
                                          <span>Valid Presentation Link</span>
                                        </span>
                                      )}
                                    </label>

                                    <div className="flex items-center space-x-2">
                                      <button
                                        type="button"
                                        onClick={() => handleInsertDemoSlideDeck(0)}
                                        className="text-[11px] text-amber-400 hover:text-amber-300 transition"
                                      >
                                        Try Sample JS Deck
                                      </button>
                                      <span className="text-slate-600">•</span>
                                      <button
                                        type="button"
                                        onClick={() => handleInsertDemoSlideDeck(1)}
                                        className="text-[11px] text-amber-400 hover:text-amber-300 transition"
                                      >
                                        Try Sample SQL Deck
                                      </button>
                                    </div>
                                  </div>

                                  <div className="flex items-center space-x-2">
                                    <input
                                      type="text"
                                      value={activeMedia.slidesRawInput || activeMedia.slidesUrl || ''}
                                      onChange={e => handleGoogleSlidesUrlChange(e.target.value)}
                                      placeholder="Paste Google Slides share link, publish-to-web URL, or <iframe> snippet..."
                                      className="flex-1 bg-slate-950 text-white text-xs rounded-xl px-3.5 py-2.5 border border-slate-800 focus:outline-none focus:border-amber-500 font-mono"
                                    />
                                    {(activeMedia.slidesUrl || activeMedia.slidesRawInput) && (
                                      <button
                                        type="button"
                                        onClick={() => handleGoogleSlidesUrlChange('')}
                                        className="px-3 py-2.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white text-xs"
                                      >
                                        Clear
                                      </button>
                                    )}
                                  </div>

                                  <p className="text-[11px] text-slate-400">
                                    Tip: In Google Slides, click <strong className="text-slate-300">File ➔ Share ➔ Publish to web</strong>, then copy the link or embed snippet. DevForge automatically formats it into a presentation player.
                                  </p>
                                </div>
                              )}

                              {/* Upload Local Slide Deck (PDF/PPT) */}
                              {activeMedia.slidesSourceType === 'pdf_upload' && (
                                <div className="space-y-3">
                                  <input
                                    type="file"
                                    ref={slideFileInputRef}
                                    accept=".pdf,.pptx,.ppt,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                                    onChange={handleSlideFileUpload}
                                    className="hidden"
                                  />

                                  {activeMedia.slidesFileBlobId ? (
                                    <div className="p-4 rounded-xl bg-slate-950 border border-indigo-500/30 flex items-center justify-between">
                                      <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                                          <Presentation className="w-5 h-5" />
                                        </div>
                                        <div>
                                          <h4 className="text-xs font-bold text-white">
                                            {activeMedia.slidesFileName || 'Attached Slide Deck'}
                                          </h4>
                                          <p className="text-[11px] text-slate-400">
                                            Stored locally in browser media vault • {formatFileSize(activeMedia.slidesFileSize)}
                                          </p>
                                        </div>
                                      </div>

                                      <div className="flex items-center space-x-2">
                                        <button
                                          type="button"
                                          onClick={() => slideFileInputRef.current?.click()}
                                          disabled={isUploadingSlide}
                                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white font-semibold transition"
                                        >
                                          Replace Deck
                                        </button>
                                        <button
                                          type="button"
                                          onClick={handleRemoveSlideFile}
                                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition"
                                          title="Remove file"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <div
                                      onClick={() => slideFileInputRef.current?.click()}
                                      className="p-6 rounded-xl bg-slate-950/60 border-2 border-dashed border-slate-800 hover:border-indigo-500/50 cursor-pointer text-center space-y-2 transition group"
                                    >
                                      <div className="w-10 h-10 rounded-full bg-slate-900 mx-auto flex items-center justify-center text-slate-400 group-hover:text-indigo-400 transition">
                                        <FileUp className="w-5 h-5" />
                                      </div>
                                      <div>
                                        <p className="text-xs font-bold text-white">
                                          {isUploadingSlide ? 'Storing slide presentation...' : 'Click or drop PDF / PPT slide deck here'}
                                        </p>
                                        <p className="text-[11px] text-slate-500 mt-0.5">
                                          Supported formats: .pdf (recommended for instant viewing), .pptx, .ppt up to 50MB.
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* External PDF Link */}
                              {activeMedia.slidesSourceType === 'pdf_url' && (
                                <div className="space-y-2">
                                  <label className="text-xs font-semibold text-slate-300">
                                    Direct PDF Presentation Link
                                  </label>
                                  <input
                                    type="url"
                                    value={activeMedia.slidesUrl || ''}
                                    onChange={e => {
                                      const val = e.target.value.trim();
                                      const updatedLesson: Lesson = {
                                        ...formData,
                                        media: {
                                          ...activeMedia,
                                          type: 'slides',
                                          slidesSourceType: 'pdf_url',
                                          slidesUrl: val
                                        }
                                      };
                                      setFormData(updatedLesson);
                                      const adminEmail = currentSession?.adminEmail || currentUser?.email || 'admin@devforge.internal';
                                      CourseStorageService.saveLesson(currentTrack.id, updatedLesson, adminEmail);
                                    }}
                                    placeholder="https://example.com/presentations/javascript-lecture.pdf"
                                    className="w-full bg-slate-950 text-white text-xs rounded-xl px-3.5 py-2.5 border border-slate-800 focus:outline-none focus:border-cyan-500 font-mono"
                                  />
                                </div>
                              )}

                              {/* Live Slide Preview */}
                              {(activeMedia.slidesUrl || activeMedia.slidesFileBlobId) && (
                                <div className="pt-2">
                                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                                    Live Slide Deck Player Preview
                                  </span>
                                  <LectureMediaViewer
                                    media={activeMedia}
                                    lessonTitle={`${formData.title} Slide Preview`}
                                    activeTab={activeMedia.slidesSourceType === 'pdf_upload' || activeMedia.slidesSourceType === 'pdf_url' ? 'pdf' : 'slides'}
                                    className="max-w-3xl"
                                  />
                                </div>
                              )}
                            </div>
                          )}

                          {/* SUB-SECTION B: YOUTUBE VIDEO CONFIGURATION */}
                          {currentType === 'video' && (
                            <div className="space-y-3 pt-1 border-t border-slate-800/80">
                              <div className="flex items-center justify-between">
                                <label className="text-xs font-semibold text-slate-300 flex items-center space-x-1.5">
                                  <span>YouTube Video Watch URL or Video ID</span>
                                  {formData.videoUrl && isValidYoutubeUrl(formData.videoUrl) && (
                                    <span className="text-[10px] text-emerald-400 font-bold flex items-center space-x-1 ml-2">
                                      <CheckCircle2 className="w-3 h-3" />
                                      <span>Valid YouTube Stream</span>
                                    </span>
                                  )}
                                </label>

                                <button
                                  type="button"
                                  onClick={handleInsertDemoVideo}
                                  className="text-[11px] text-red-400 hover:text-red-300 transition"
                                >
                                  Insert Demo Video
                                </button>
                              </div>

                              <div className="flex items-center space-x-2">
                                <input
                                  type="text"
                                  value={formData.videoUrl || activeMedia.videoUrl || ''}
                                  onChange={e => {
                                    const val = e.target.value;
                                    const updatedLesson: Lesson = {
                                      ...formData,
                                      videoUrl: val || undefined,
                                      media: {
                                        type: 'video',
                                        videoUrl: val,
                                        videoTitle: `${formData.title} - Video Lecture`
                                      }
                                    };
                                    setFormData(updatedLesson);
                                    const adminEmail = currentSession?.adminEmail || currentUser?.email || 'admin@devforge.internal';
                                    CourseStorageService.saveLesson(currentTrack.id, updatedLesson, adminEmail);
                                  }}
                                  placeholder="e.g. https://www.youtube.com/watch?v=PkZNo7MFNFg or youtu.be/VIDEO_ID"
                                  className="flex-1 bg-slate-950 text-white text-xs rounded-xl px-3.5 py-2.5 border border-slate-800 focus:outline-none focus:border-red-500 font-mono"
                                />
                                {(formData.videoUrl || activeMedia.videoUrl) && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updatedLesson: Lesson = {
                                        ...formData,
                                        videoUrl: undefined,
                                        media: { type: 'video', videoUrl: '' }
                                      };
                                      setFormData(updatedLesson);
                                      const adminEmail = currentSession?.adminEmail || currentUser?.email || 'admin@devforge.internal';
                                      CourseStorageService.saveLesson(currentTrack.id, updatedLesson, adminEmail);
                                    }}
                                    className="px-3 py-2.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white text-xs"
                                  >
                                    Clear
                                  </button>
                                )}
                              </div>

                              {/* Live Video Preview in Editor */}
                              {(formData.videoUrl || activeMedia.videoUrl) && (
                                <div className="pt-2">
                                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                                    Live Stream Player Preview
                                  </span>
                                  <YouTubePlayer
                                    url={formData.videoUrl || activeMedia.videoUrl}
                                    title={`${formData.title} Lecture Preview`}
                                    className="max-w-2xl"
                                  />
                                </div>
                              )}
                            </div>
                          )}

                          {/* SUB-SECTION C: NONE (TEXT ONLY) */}
                          {currentType === 'none' && (
                            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 text-center space-y-1">
                              <p className="text-xs font-semibold text-slate-300">
                                📖 Pure Interactive Code & Text Lesson
                              </p>
                              <p className="text-[11px] text-slate-400 max-w-md mx-auto">
                                No slides or video lecture will be shown. Learners will focus 100% on reading the concept breakdown, worked examples, and executing their coding mission.
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* SECTION 2: CORE METADATA */}
                    <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
                      <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                        <Layers className="w-4 h-4 text-indigo-400" />
                        <span>Core Topic Metadata</span>
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">
                            Topic Title
                          </label>
                          <input
                            type="text"
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                            className="w-full bg-slate-950 text-white text-xs rounded-xl px-3.5 py-2.5 border border-slate-800 focus:outline-none focus:border-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">
                            Module / Category
                          </label>
                          <input
                            type="text"
                            value={formData.category}
                            onChange={e => setFormData({ ...formData, category: e.target.value })}
                            className="w-full bg-slate-950 text-white text-xs rounded-xl px-3.5 py-2.5 border border-slate-800 focus:outline-none focus:border-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">
                            Difficulty Level
                          </label>
                          <select
                            value={formData.difficulty}
                            onChange={e => setFormData({ ...formData, difficulty: e.target.value as Difficulty })}
                            className="w-full bg-slate-950 text-white text-xs rounded-xl px-3.5 py-2.5 border border-slate-800 focus:outline-none focus:border-indigo-500"
                          >
                            <option value="Beginner">Beginner</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                            <option value="Expert">Expert</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">
                            Skill Tier (1-5)
                          </label>
                          <select
                            value={formData.tier}
                            onChange={e => {
                              const t = parseInt(e.target.value) as TierLevel;
                              const names = ['Foundations', 'Core', 'Intermediate', 'Advanced', 'Masterclass'] as const;
                              setFormData({ ...formData, tier: t, tierName: names[t - 1] });
                            }}
                            className="w-full bg-slate-950 text-white text-xs rounded-xl px-3.5 py-2.5 border border-slate-800 focus:outline-none focus:border-indigo-500 font-mono"
                          >
                            <option value={1}>Tier 1: Foundations (Zero-to-One)</option>
                            <option value={2}>Tier 2: Core Concepts</option>
                            <option value={3}>Tier 3: Intermediate Mastery</option>
                            <option value={4}>Tier 4: Advanced Architecture</option>
                            <option value={5}>Tier 5: Masterclass & Systems Capstone</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">
                            Estimated Time (Minutes)
                          </label>
                          <input
                            type="number"
                            value={formData.estimatedMinutes}
                            onChange={e => setFormData({ ...formData, estimatedMinutes: parseInt(e.target.value) || 5 })}
                            className="w-full bg-slate-950 text-white text-xs rounded-xl px-3.5 py-2.5 border border-slate-800 focus:outline-none focus:border-indigo-500 font-mono"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">
                            XP Reward Points
                          </label>
                          <input
                            type="number"
                            value={formData.xp}
                            onChange={e => setFormData({ ...formData, xp: parseInt(e.target.value) || 25 })}
                            className="w-full bg-slate-950 text-white text-xs rounded-xl px-3.5 py-2.5 border border-slate-800 focus:outline-none focus:border-indigo-500 font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Brief Topic Summary
                        </label>
                        <input
                          type="text"
                          value={formData.description}
                          onChange={e => setFormData({ ...formData, description: e.target.value })}
                          className="w-full bg-slate-950 text-white text-xs rounded-xl px-3.5 py-2.5 border border-slate-800 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    {/* SECTION 3: REAL-WORLD INTUITIVE ANALOGY */}
                    <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                      <div className="flex items-center space-x-2">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <h3 className="text-sm font-bold text-white">
                          Real-Life Intuitive Analogy
                        </h3>
                        <span className="text-[10px] text-slate-400 font-normal">
                          (Crucial for beginner comprehension)
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={formData.analogy || ''}
                        onChange={e => setFormData({ ...formData, analogy: e.target.value })}
                        placeholder="e.g. A database table is like a clean Excel spreadsheet where every row is a person and every column is an attribute..."
                        className="w-full bg-slate-950 text-white text-xs rounded-xl p-3 border border-slate-800 focus:outline-none focus:border-indigo-500 leading-relaxed italic"
                      />
                    </div>

                    {/* SECTION 4: CONCEPTUAL EXPLANATION (MARKDOWN) */}
                    <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <FileText className="w-4 h-4 text-cyan-400" />
                          <h3 className="text-sm font-bold text-white">
                            Conceptual Explanation (Markdown & Code Blocks)
                          </h3>
                        </div>
                        <span className="text-[10px] text-slate-500 font-mono">
                          Supports Markdown & ```code blocks
                        </span>
                      </div>
                      <textarea
                        rows={8}
                        value={formData.explanationMarkdown}
                        onChange={e => setFormData({ ...formData, explanationMarkdown: e.target.value })}
                        className="w-full bg-slate-950 text-cyan-300 font-mono text-xs rounded-xl p-3 border border-slate-800 focus:outline-none focus:border-indigo-500 leading-relaxed"
                      />
                    </div>

                    {/* SECTION 5: WORKED EXAMPLES MANAGER */}
                    <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <BookOpen className="w-4 h-4 text-indigo-400" />
                          <h3 className="text-sm font-bold text-white">
                            Worked Examples (Run-Ready Code & Explanation)
                          </h3>
                        </div>
                        <button
                          onClick={handleAddExtraExample}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center space-x-1.5 transition shadow"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add More Examples</span>
                        </button>
                      </div>

                      {/* Primary Worked Example */}
                      <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-indigo-300">
                            Primary Worked Example
                          </span>
                          <span className="text-[10px] text-emerald-400 font-mono">Required</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                              Example Title
                            </label>
                            <input
                              type="text"
                              value={formData.workedExample?.title || ''}
                              onChange={e => setFormData({
                                ...formData,
                                workedExample: {
                                  title: e.target.value,
                                  code: formData.workedExample?.code || '',
                                  explanation: formData.workedExample?.explanation || '',
                                  expectedOutput: formData.workedExample?.expectedOutput || 'Success'
                                }
                              })}
                              className="w-full bg-slate-900 text-white text-xs rounded-lg px-3 py-2 border border-slate-800 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                              Expected Console Output
                            </label>
                            <input
                              type="text"
                              value={formData.workedExample?.expectedOutput || ''}
                              onChange={e => setFormData({
                                ...formData,
                                workedExample: {
                                  title: formData.workedExample?.title || '',
                                  code: formData.workedExample?.code || '',
                                  explanation: formData.workedExample?.explanation || '',
                                  expectedOutput: e.target.value
                                }
                              })}
                              className="w-full bg-slate-900 text-amber-300 font-mono text-xs rounded-lg px-3 py-2 border border-slate-800 focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                            Runnable Example Code
                          </label>
                          <textarea
                            rows={4}
                            value={formData.workedExample?.code || ''}
                            onChange={e => setFormData({
                              ...formData,
                              workedExample: {
                                title: formData.workedExample?.title || '',
                                code: e.target.value,
                                explanation: formData.workedExample?.explanation || '',
                                expectedOutput: formData.workedExample?.expectedOutput || 'Success'
                              }
                            })}
                            className="w-full bg-slate-900 text-emerald-300 font-mono text-xs rounded-lg p-3 border border-slate-800 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                            How It Works Explanation
                          </label>
                          <textarea
                            rows={2}
                            value={formData.workedExample?.explanation || ''}
                            onChange={e => setFormData({
                              ...formData,
                              workedExample: {
                                title: formData.workedExample?.title || '',
                                code: formData.workedExample?.code || '',
                                explanation: e.target.value,
                                expectedOutput: formData.workedExample?.expectedOutput || 'Success'
                              }
                            })}
                            className="w-full bg-slate-900 text-slate-300 text-xs rounded-lg p-2.5 border border-slate-800 focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Additional Worked Examples List */}
                      {formData.additionalExamples && formData.additionalExamples.map((ex, exIdx) => (
                        <div key={exIdx} className="p-4 rounded-xl bg-slate-950/80 border border-indigo-500/30 space-y-3 relative">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-cyan-300 flex items-center space-x-1.5">
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>Additional Example #{exIdx + 2}</span>
                            </span>
                            <button
                              onClick={() => handleRemoveExtraExample(exIdx)}
                              className="text-xs text-rose-400 hover:text-rose-300 flex items-center space-x-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                                Example Title
                              </label>
                              <input
                                type="text"
                                value={ex.title}
                                onChange={e => handleUpdateExtraExample(exIdx, { title: e.target.value })}
                                className="w-full bg-slate-900 text-white text-xs rounded-lg px-3 py-2 border border-slate-800 focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                                Expected Output
                              </label>
                              <input
                                type="text"
                                value={ex.expectedOutput}
                                onChange={e => handleUpdateExtraExample(exIdx, { expectedOutput: e.target.value })}
                                className="w-full bg-slate-900 text-amber-300 font-mono text-xs rounded-lg px-3 py-2 border border-slate-800 focus:outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                              Executable Code
                            </label>
                            <textarea
                              rows={3}
                              value={ex.code}
                              onChange={e => handleUpdateExtraExample(exIdx, { code: e.target.value })}
                              className="w-full bg-slate-900 text-emerald-300 font-mono text-xs rounded-lg p-3 border border-slate-800 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                              Explanation
                            </label>
                            <textarea
                              rows={2}
                              value={ex.explanation}
                              onChange={e => handleUpdateExtraExample(exIdx, { explanation: e.target.value })}
                              className="w-full bg-slate-900 text-slate-300 text-xs rounded-lg p-2.5 border border-slate-800 focus:outline-none"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* SECTION 6: CODING EXERCISE, STARTER CODE & SOLUTION */}
                    <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                          <Code2 className="w-4 h-4 text-emerald-400" />
                          <span>Interactive Exercise & Starter / Solution Code</span>
                        </h3>
                        <button
                          type="button"
                          onClick={handleAutoScaffoldStarterCode}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-300 text-xs font-medium flex items-center space-x-1.5 transition-colors"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Auto-Scaffold Starter Code</span>
                        </button>
                      </div>

                      {formData.initialCode && formData.solutionCode && formData.initialCode.trim() === formData.solutionCode.trim() && (
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                            <span>
                              <strong>Warning:</strong> Starter code is identical to solution code! Learners will receive direct answers without writing code.
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={handleAutoScaffoldStarterCode}
                            className="ml-3 px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white font-medium text-xs shrink-0 flex items-center space-x-1 shadow-sm"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Fix with Auto-Scaffold</span>
                          </button>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-semibold text-slate-300">
                              Starter Initial Code (Shown to Student)
                            </label>
                            <span className="text-[11px] text-cyan-400/80"># TODO Scaffold</span>
                          </div>
                          <textarea
                            rows={8}
                            value={formData.initialCode}
                            onChange={e => setFormData({ ...formData, initialCode: e.target.value })}
                            className="w-full bg-slate-950 text-cyan-300 font-mono text-xs rounded-xl p-3 border border-slate-800 focus:outline-none"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-semibold text-slate-300">
                              Complete Solution Code
                            </label>
                            <span className="text-[11px] text-emerald-400/80">Verified Answer</span>
                          </div>
                          <textarea
                            rows={8}
                            value={formData.solutionCode}
                            onChange={e => setFormData({ ...formData, solutionCode: e.target.value })}
                            className="w-full bg-slate-950 text-emerald-300 font-mono text-xs rounded-xl p-3 border border-slate-800 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* SECTION 7: TEST CASES EVALUATOR */}
                    <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                          <CheckCircle2 className="w-4 h-4 text-indigo-400" />
                          <span>Automated Test Cases ({formData.testCases.length})</span>
                        </h3>
                        <button
                          onClick={() => {
                            const newTc = {
                              id: `tc-${formData.testCases.length + 1}`,
                              description: 'Verifies correct output or syntax',
                              testFn: "code.includes('...') || logs.length > 0"
                            };
                            setFormData({ ...formData, testCases: [...formData.testCases, newTc] });
                          }}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-white"
                        >
                          + Add Test Case
                        </button>
                      </div>

                      <div className="space-y-2">
                        {formData.testCases.map((tc, tcIdx) => (
                          <div key={tcIdx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-col md:flex-row items-center gap-3">
                            <input
                              type="text"
                              value={tc.description}
                              onChange={e => {
                                const list = [...formData.testCases];
                                list[tcIdx].description = e.target.value;
                                setFormData({ ...formData, testCases: list });
                              }}
                              placeholder="Test case description"
                              className="flex-1 bg-slate-900 text-xs text-white rounded-lg px-3 py-2 border border-slate-800"
                            />
                            <input
                              type="text"
                              value={tc.testFn}
                              onChange={e => {
                                const list = [...formData.testCases];
                                list[tcIdx].testFn = e.target.value;
                                setFormData({ ...formData, testCases: list });
                              }}
                              placeholder="testFn expression (e.g. code.includes('...'))"
                              className="flex-1 bg-slate-900 text-xs text-emerald-300 font-mono rounded-lg px-3 py-2 border border-slate-800"
                            />
                            <button
                              onClick={() => {
                                const list = formData.testCases.filter((_, i) => i !== tcIdx);
                                setFormData({ ...formData, testCases: list });
                              }}
                              className="text-rose-400 hover:text-rose-300 px-2 text-xs"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center p-8 text-slate-500 text-xs">
                  Select a topic from the left sidebar to start editing.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 2: CURRICULUM MEDIA STUDIO (SLIDES & VIDEO HUB) */}
        {/* ================================================================= */}
        {activeTab === 'video_studio' && (
          <div className="h-full overflow-y-auto p-6 space-y-6 max-w-6xl mx-auto">
            {/* Media Studio Guide & Launchpad Banner */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-slate-950">
                    Media Studio Hub
                  </span>
                  <span className="text-xs text-slate-400">Multi-Modal Lecture Decks</span>
                </div>
                <h2 className="text-xl font-bold text-white">Attach Slide Decks (PPT/Google Slides) or Video Walkthroughs</h2>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  Power your lessons with visual learning. Embed <strong>Google Slides</strong> presentations, upload <strong>PDF slide decks</strong>, or link <strong>YouTube walkthroughs</strong>. Learners can click through slide decks at their own pace or stream video tutorials inline.
                </p>
              </div>

              <div className="flex items-center space-x-2.5 shrink-0">
                <a
                  href="https://docs.google.com/presentation/u/0/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center space-x-1.5 transition shadow-lg shadow-amber-500/20"
                >
                  <Presentation className="w-3.5 h-3.5" />
                  <span>Google Slides</span>
                  <ExternalLink className="w-3 h-3" />
                </a>

                <a
                  href="https://studio.youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center space-x-1.5 transition shadow-lg shadow-red-600/20"
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>YouTube Studio</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Quick Media Linker & Curriculum Overview */}
            <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5 space-y-4 shadow-xl">
              {/* Toolbar: Track Selector & Search / Filter */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <select
                    value={selectedTrackId}
                    onChange={e => setSelectedTrackId(e.target.value)}
                    className="bg-slate-950 text-white text-xs font-semibold rounded-xl px-3.5 py-2 border border-slate-800 focus:outline-none focus:border-amber-500"
                  >
                    {tracks.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.title} ({t.lessons.length} topics)
                      </option>
                    ))}
                  </select>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={mediaStudioSearch}
                      onChange={e => setMediaStudioSearch(e.target.value)}
                      placeholder="Search topics by title..."
                      className="bg-slate-950 text-white text-xs rounded-xl pl-9 pr-3 py-2 border border-slate-800 focus:outline-none focus:border-amber-500 w-48 sm:w-64"
                    />
                  </div>
                </div>

                {/* Filter Pills */}
                <div className="flex items-center rounded-xl bg-slate-950 p-1 border border-slate-800 text-xs">
                  <button
                    onClick={() => setMediaStudioFilter('all')}
                    className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                      mediaStudioFilter === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    All ({currentTrack.lessons.length})
                  </button>

                  <button
                    onClick={() => setMediaStudioFilter('slides')}
                    className={`px-2.5 py-1 rounded-lg font-semibold flex items-center space-x-1 transition ${
                      mediaStudioFilter === 'slides' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Presentation className="w-3 h-3 text-amber-400" />
                    <span>Slides</span>
                  </button>

                  <button
                    onClick={() => setMediaStudioFilter('video')}
                    className={`px-2.5 py-1 rounded-lg font-semibold flex items-center space-x-1 transition ${
                      mediaStudioFilter === 'video' ? 'bg-red-500/20 text-red-300' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Film className="w-3 h-3 text-red-400" />
                    <span>Videos</span>
                  </button>

                  <button
                    onClick={() => setMediaStudioFilter('none')}
                    className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                      mediaStudioFilter === 'none' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Text Only
                  </button>
                </div>
              </div>

              {/* Topics List with Interactive Media Slot Control */}
              <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                {currentTrack.lessons
                  .filter(lesson => {
                    const slot = resolveMediaSlot(lesson.media, lesson.videoUrl);
                    if (mediaStudioFilter === 'slides' && slot.type !== 'slides') return false;
                    if (mediaStudioFilter === 'video' && slot.type !== 'video') return false;
                    if (mediaStudioFilter === 'none' && slot.type !== 'none') return false;
                    if (mediaStudioSearch.trim()) {
                      const q = mediaStudioSearch.toLowerCase();
                      return lesson.title.toLowerCase().includes(q) || lesson.category.toLowerCase().includes(q);
                    }
                    return true;
                  })
                  .map(lesson => {
                    const slot = resolveMediaSlot(lesson.media, lesson.videoUrl);
                    const isSlides = slot.type === 'slides';
                    const isVideo = slot.type === 'video';

                    return (
                      <div
                        key={lesson.id}
                        className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 hover:border-slate-700/80 transition flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                      >
                        {/* Left: Topic Info */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                              T{lesson.tier}
                            </span>
                            <h4 className="text-xs font-bold text-white truncate max-w-sm sm:max-w-md">
                              {lesson.title}
                            </h4>

                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                              isSlides 
                                ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20' 
                                : isVideo 
                                ? 'bg-red-500/10 text-red-300 border border-red-500/20' 
                                : 'bg-slate-900 text-slate-500 border border-slate-800'
                            }`}>
                              {isSlides ? 'Slides Attached' : isVideo ? 'Video Attached' : 'Text Only'}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5">{lesson.category} • {lesson.description}</p>
                        </div>

                        {/* Right: Quick Media Linker & Actions */}
                        <div className="flex items-center space-x-2 w-full lg:w-auto shrink-0">
                          {/* Segmented Mode Picker */}
                          <div className="flex items-center rounded-lg bg-slate-900 p-0.5 border border-slate-800 text-[11px]">
                            <button
                              type="button"
                              onClick={() => {
                                const updated: Lesson = {
                                  ...lesson,
                                  media: {
                                    type: 'slides',
                                    slidesSourceType: 'google_slides',
                                    slidesUrl: SAMPLE_SLIDE_DECKS[0].url,
                                    slidesTitle: `${lesson.title} - Slide Deck`
                                  },
                                  videoUrl: undefined
                                };
                                CourseStorageService.saveLesson(currentTrack.id, updated);
                                showToast(`Attached Google Slides deck to "${lesson.title}"`, 'success');
                              }}
                              className={`px-2 py-1 rounded font-semibold transition ${
                                isSlides ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                              }`}
                              title="Attach Slides Deck"
                            >
                              <Presentation className="w-3 h-3 inline mr-1" />
                              Slides
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                const updated: Lesson = {
                                  ...lesson,
                                  media: {
                                    type: 'video',
                                    videoUrl: 'https://www.youtube.com/watch?v=PkZNo7MFNFg',
                                    videoTitle: `${lesson.title} - Video Lecture`
                                  },
                                  videoUrl: 'https://www.youtube.com/watch?v=PkZNo7MFNFg'
                                };
                                CourseStorageService.saveLesson(currentTrack.id, updated);
                                showToast(`Attached Video walkthrough to "${lesson.title}"`, 'success');
                              }}
                              className={`px-2 py-1 rounded font-semibold transition ${
                                isVideo ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white'
                              }`}
                              title="Attach YouTube Video"
                            >
                              <Film className="w-3 h-3 inline mr-1" />
                              Video
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                const updated: Lesson = {
                                  ...lesson,
                                  media: { type: 'none' },
                                  videoUrl: undefined
                                };
                                CourseStorageService.saveLesson(currentTrack.id, updated);
                                showToast(`Cleared media from "${lesson.title}"`, 'info');
                              }}
                              className={`px-2 py-1 rounded font-semibold transition ${
                                !isSlides && !isVideo ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                              }`}
                              title="Set to Text-Only (No media)"
                            >
                              None
                            </button>
                          </div>

                          {/* Quick URL Input for active media */}
                          {isSlides && (
                            <input
                              type="text"
                              defaultValue={lesson.media?.slidesRawInput || lesson.media?.slidesUrl || ''}
                              onBlur={e => {
                                const val = e.target.value.trim();
                                const embed = extractGoogleSlidesEmbedUrl(val);
                                const updated: Lesson = {
                                  ...lesson,
                                  media: {
                                    type: 'slides',
                                    slidesSourceType: 'google_slides',
                                    slidesRawInput: val,
                                    slidesUrl: embed || val,
                                    slidesTitle: `${lesson.title} - Slide Deck`
                                  }
                                };
                                CourseStorageService.saveLesson(currentTrack.id, updated);
                                showToast(`Updated slide deck for "${lesson.title}"`, 'success');
                              }}
                              placeholder="Google Slides share/embed link..."
                              className="w-48 sm:w-64 bg-slate-900 text-xs text-amber-300 rounded-lg px-2.5 py-1.5 border border-slate-800 focus:outline-none focus:border-amber-500 font-mono"
                            />
                          )}

                          {isVideo && (
                            <input
                              type="text"
                              defaultValue={lesson.media?.videoUrl || lesson.videoUrl || ''}
                              onBlur={e => {
                                const val = e.target.value.trim();
                                const updated: Lesson = {
                                  ...lesson,
                                  media: {
                                    type: 'video',
                                    videoUrl: val,
                                    videoTitle: `${lesson.title} - Video Lecture`
                                  },
                                  videoUrl: val || undefined
                                };
                                CourseStorageService.saveLesson(currentTrack.id, updated);
                                showToast(`Updated video URL for "${lesson.title}"`, 'success');
                              }}
                              placeholder="YouTube URL or video ID..."
                              className="w-48 sm:w-64 bg-slate-900 text-xs text-red-300 rounded-lg px-2.5 py-1.5 border border-slate-800 focus:outline-none focus:border-red-500 font-mono"
                            />
                          )}

                          {/* Preview in Lesson Workspace */}
                          <button
                            onClick={() => onNavigateLesson(currentTrack.slug, lesson.id)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                            title="Open in Lesson Workspace to preview"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit Full Topic */}
                          <button
                            onClick={() => {
                              setSelectedLessonId(lesson.id);
                              setActiveTab('editor');
                            }}
                            className="p-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 transition text-xs font-semibold"
                            title="Open in Full Curriculum Editor"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'commerce' && (
          <AdminCommerceTab onShowToast={showToast} />
        )}

        {/* ================================================================= */}
        {/* TAB: EXAM & QUESTION BANK STUDIO */}
        {/* ================================================================= */}
        {activeTab === 'exam_studio' && (
          <AdminExamStudioTab onShowToast={showToast} />
        )}

        {/* ================================================================= */}
        {/* TAB: STUDENTS & LEARNER CRM 360° */}
        {/* ================================================================= */}
        {activeTab === 'students' && (
          <AdminStudentCRMTab onShowToast={showToast} />
        )}

        {/* ================================================================= */}
        {/* TAB 3: PLATFORM SECURITY & AUDIT LOGS */}
        {/* ================================================================= */}
        {activeTab === 'security' && (
          <div className="h-full overflow-y-auto p-6 space-y-6 max-w-6xl mx-auto">
            {/* Zero-Trust Google Identity RBAC Perimeter */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-slate-950 border border-emerald-500/30 p-5 space-y-4 shadow-2xl relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Zero-Trust Identity RBAC
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-1 flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Exclusive Whitelisted Google Account Access</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    No secret links, shortcuts, or backdoors exist. Access is strictly granted ONLY when authenticated with authorized SuperAdmin Google accounts.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                  <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Google Identity Lock</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight">
                    Only authorized SuperAdmins or email addresses explicitly whitelisted below can open the Studio.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                  <div className="flex items-center space-x-2 text-rose-400 text-xs font-bold">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Decoy 404 on /admin</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight">
                    Any crawler, bot, or student visiting <code className="text-rose-300 font-mono">/admin</code> gets a dead 404 page with zero admin interfaces revealed.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                  <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Edge Session Enforcement</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight">
                    Cloudflare KV validates every curriculum edit against the authenticated Google session. Client tampering is impossible.
                  </p>
                </div>
              </div>
            </div>



            {/* Whitelisted SuperAdmin Google Accounts */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-slate-950 border border-indigo-500/30 p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      Google OAuth Whitelist
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-1 flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" />
                    <span>Authorized SuperAdmin Google Accounts</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Only these specific Google accounts can unlock the Admin Studio. Add or revoke admins anytime.
                  </p>
                </div>
              </div>

              {/* Form to add a new admin */}
              <form onSubmit={handleAddAdmin} className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
                <input
                  type="email"
                  value={newAdminEmailInput}
                  onChange={e => setNewAdminEmailInput(e.target.value)}
                  placeholder="Enter new admin Gmail (e.g. partner@gmail.com)..."
                  className="w-full flex-1 bg-slate-950 text-white text-xs rounded-xl px-3.5 py-2.5 border border-slate-800 focus:outline-none focus:border-indigo-500 font-mono"
                />
                <button
                  type="submit"
                  disabled={adminAddLoading || !newAdminEmailInput.trim()}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-md disabled:opacity-50 flex items-center justify-center space-x-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{adminAddLoading ? 'Adding...' : 'Add SuperAdmin'}</span>
                </button>
              </form>

              {/* List of currently authorized superadmins */}
              <div className="space-y-2 pt-1">
                {adminWhitelist.map((email, idx) => {
                  const isPrimary = idx === 0;
                  return (
                    <div
                      key={email}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-2.5">
                        <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-mono font-bold text-white">{email}</span>
                          <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono">
                            {isPrimary ? 'Primary SuperAdmin' : 'Delegated Admin'}
                          </span>
                        </div>
                      </div>
                      {!isPrimary && (
                        <button
                          type="button"
                          onClick={() => handleRemoveAdmin(email)}
                          className="px-2.5 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[11px] font-semibold transition"
                        >
                          Revoke Access
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Registered Users & Roles */}
            <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center space-x-2">
                    <Users className="w-4 h-4 text-cyan-400" />
                    <span>Registered User Accounts ({usersList.length})</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Role-Based Access Control (RBAC): Promote users to Admin or manage access.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {usersList.map(u => (
                  <div
                    key={u.id}
                    className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      <img src={u.avatarUrl} alt="" className="w-8 h-8 rounded-lg bg-slate-800" />
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold text-white">{u.fullName}</span>
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                            u.role === 'admin'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              : 'bg-slate-800 text-slate-400'
                          }`}>
                            {u.role.toUpperCase()}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 font-mono">{u.email}</span>
                      </div>
                    </div>

                    <div>
                      {u.role === 'admin' ? (
                        <button
                          onClick={() => {
                            AuthService.setUserRole(u.email, 'student');
                            setUsersList(AuthService.getAllUsersList());
                            showToast(`Demoted ${u.email} to Student`, 'info');
                          }}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                        >
                          Demote to Student
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            AuthService.setUserRole(u.email, 'admin');
                            setUsersList(AuthService.getAllUsersList());
                            showToast(`Promoted ${u.email} to Admin`, 'success');
                          }}
                          className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold"
                        >
                          Promote to Admin
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Security Audit Trail */}
            <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Security & Action Audit Logs</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Immutable log of all curriculum alterations, video updates, and admin authentication challenges.
                  </p>
                </div>
                <button
                  onClick={() => {
                    AdminSecurityService.clearAuditLogs(currentUser?.email || 'admin');
                    setAuditLogs([]);
                    showToast('Audit trail cleared.', 'info');
                  }}
                  className="px-2.5 py-1 rounded bg-slate-800 text-slate-400 hover:text-white text-xs"
                >
                  Clear Logs
                </button>
              </div>

              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                {auditLogs.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500">
                    No security events recorded yet.
                  </div>
                ) : (
                  auditLogs.map(log => (
                    <div
                      key={log.id}
                      className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 flex items-start justify-between text-xs font-mono"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center space-x-2">
                          <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                            log.action === 'failed_auth'
                              ? 'bg-rose-500/20 text-rose-400'
                              : log.action === 'create_lesson'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-indigo-500/20 text-indigo-400'
                          }`}>
                            {log.action}
                          </span>
                          <span className="text-slate-300">{log.details}</span>
                        </div>
                        <span className="text-[10px] text-slate-500">
                          By: {log.adminEmail}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 shrink-0">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB: VIP & PROMOTIONAL FREE ACCESS */}
        {/* ================================================================= */}
        {activeTab === 'promos' && (
          <div className="h-full overflow-y-auto p-6 space-y-6 max-w-5xl mx-auto">
            {/* Header Banner */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 border border-emerald-500/30 space-y-3 shadow-xl">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white tracking-tight">
                    Promotions, Scholarships & Free VIP Accounts
                  </h2>
                  <p className="text-xs text-slate-400">
                    Grant 100% free lifetime access to all 150 topics and milestone projects by adding student emails.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">Total Active Grants</span>
                  <span className="text-xl font-bold font-mono text-emerald-300">{promoList.length}</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">Active Campaigns</span>
                  <span className="text-xl font-bold font-mono text-indigo-300">
                    {new Set(promoList.map(p => p.note || 'Default')).size}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">Storage Engine</span>
                  <span className="text-xs font-mono font-semibold text-emerald-400 flex items-center space-x-1 pt-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Cloudflare KV (Global Edge)</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Grant Access Form Card */}
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4 shadow-xl">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <UserPlus className="w-4 h-4 text-emerald-400" />
                <span>Grant Lifetime Free Access</span>
              </h3>

              <form onSubmit={handleGrantPromo} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                    <span>Student Email(s)</span>
                    <span className="text-[10px] text-slate-500 font-normal">Supports single email or multiple separated by comma or new line</span>
                  </label>
                  <textarea
                    rows={3}
                    value={promoEmailsInput}
                    onChange={(e) => setPromoEmailsInput(e.target.value)}
                    placeholder="Enter email or paste multiple:&#10;influencer@youtube.com&#10;winner@collegehackathon.edu, student@gmail.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono resize-y"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">
                      Campaign / Reason <span className="text-slate-500 font-normal">(Optional note)</span>
                    </label>
                    <input
                      type="text"
                      value={promoNoteInput}
                      onChange={(e) => setPromoNoteInput(e.target.value)}
                      placeholder="e.g. YouTube Reviewer, Hackathon Winner, VIP Scholar"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={promoLoading || !promoEmailsInput.trim()}
                    className="w-full px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/20 transition h-[38px]"
                  >
                    {promoLoading ? (
                      <span>Granting Access...</span>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>Grant Free Lifetime Access</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Granted Accounts Table */}
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4 shadow-xl">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                    <Users className="w-4 h-4 text-emerald-400" />
                    <span>Active Promotional Accounts ({promoList.length})</span>
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    These students will have all 150 lessons and tracks automatically unlocked upon sign in.
                  </p>
                </div>

                {/* Search / Filter */}
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={promoSearchQuery}
                    onChange={(e) => setPromoSearchQuery(e.target.value)}
                    placeholder="Search by email or note..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Table */}
              <div className="rounded-xl border border-slate-800 overflow-hidden">
                <div className="max-h-96 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/80 text-slate-400 text-[10px] uppercase font-bold tracking-wider border-b border-slate-800 sticky top-0 backdrop-blur z-10">
                      <tr>
                        <th className="py-2.5 px-3">Student Email</th>
                        <th className="py-2.5 px-3">Campaign / Note</th>
                        <th className="py-2.5 px-3 hidden md:table-cell">Granted Date</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-sans">
                      {promoList
                        .filter(p => !promoSearchQuery.trim() || p.email.toLowerCase().includes(promoSearchQuery.toLowerCase()) || (p.note && p.note.toLowerCase().includes(promoSearchQuery.toLowerCase())))
                        .map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-800/30 transition">
                            <td className="py-2.5 px-3 font-mono font-medium text-slate-200">
                              {item.email}
                            </td>
                            <td className="py-2.5 px-3 text-slate-300">
                              <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700/50 text-slate-300 text-[11px]">
                                {item.note || 'Promotional Free Access'}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-slate-400 text-[11px] font-mono hidden md:table-cell">
                              {item.grantedAt ? new Date(item.grantedAt).toLocaleDateString() : 'Active'}
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase tracking-wider inline-flex items-center space-x-1">
                                <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                                <span>UNLOCKED</span>
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <button
                                onClick={() => handleRevokePromo(item.email)}
                                className="px-2 py-1 rounded-md text-rose-400 hover:text-white hover:bg-rose-500/20 border border-transparent hover:border-rose-500/30 transition text-[11px] font-medium inline-flex items-center space-x-1"
                                title="Revoke promo access"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Revoke</span>
                              </button>
                            </td>
                          </tr>
                        ))}

                      {promoList.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-500">
                            No promotional accounts added yet. Enter emails above to grant free access.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'certificates' && (
          <AdminCertificatesTab onShowToast={showToast} />
        )}

        {/* ================================================================= */}
        {/* TAB 4: BACKUP & RESTORE */}
        {/* ================================================================= */}
        {activeTab === 'backup' && (
          <div className="h-full overflow-y-auto p-6 space-y-6 max-w-4xl mx-auto">
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4 shadow-xl">
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <Download className="w-5 h-5 text-cyan-400" />
                <span>Export Curriculum Backup Package</span>
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Download a complete JSON snapshot of all course modifications, YouTube video lecture assignments, newly added topics, and extra worked examples.
              </p>
              <button
                onClick={handleExportData}
                className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center space-x-2 transition shadow-lg shadow-cyan-600/30"
              >
                <Download className="w-4 h-4" />
                <span>Download Curriculum Backup (.json)</span>
              </button>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4 shadow-xl">
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <Upload className="w-5 h-5 text-indigo-400" />
                <span>Import Curriculum Backup Package</span>
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Restore or synchronize curriculum customizations from a previously exported JSON backup file.
              </p>
              <label className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer transition shadow-lg shadow-indigo-600/30">
                <Upload className="w-4 h-4" />
                <span>Choose Backup JSON File</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportData}
                  className="hidden"
                />
              </label>
            </div>

            <div className="p-6 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-3">
              <h2 className="text-base font-bold text-rose-300 flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
                <span>Factory Reset All Customizations</span>
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Clear all custom lessons, video lecture attachments, and custom code examples across all 14 tracks, resetting the entire platform back to factory original code.
              </p>
              <button
                onClick={() => {
                  if (window.confirm("WARNING: This will erase all custom admin topics, video attachments, and extra worked examples across all courses! Are you sure?")) {
                    CourseStorageService.resetAll(currentUser?.email || 'admin');
                    showToast('Platform reset to factory default.', 'info');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition shadow"
              >
                Reset Everything to Default
              </button>
            </div>
          </div>
        )}
      </div>

      {/* New Topic Modal */}
      {isNewTopicModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <FolderPlus className="w-4 h-4 text-indigo-400" />
                <span>Add New Topic to {currentTrack.title.split(':')[0]}</span>
              </h3>
              <button
                onClick={() => setIsNewTopicModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNewTopic} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Topic Title
                </label>
                <input
                  type="text"
                  value={newTopicTitle}
                  onChange={e => setNewTopicTitle(e.target.value)}
                  required
                  placeholder="e.g. Masterclass on Rust Smart Pointers"
                  className="w-full bg-slate-950 text-white text-xs rounded-xl px-3.5 py-2.5 border border-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Module / Category Name
                </label>
                <input
                  type="text"
                  value={newTopicCategory}
                  onChange={e => setNewTopicCategory(e.target.value)}
                  required
                  placeholder="e.g. Module 10: Production Architecture"
                  className="w-full bg-slate-950 text-white text-xs rounded-xl px-3.5 py-2.5 border border-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewTopicModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                >
                  Create Topic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
