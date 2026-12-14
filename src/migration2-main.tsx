// Migration 2: the home page, and the first time a user opens an Email, Slack or Voice conversation, the conversation view is highlighted with a note that notes and activity now appear there.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import './tokens/tokens.css'
import './tokens/typography.css'
import './index.css'
import './omni/index.css'
import App from './omni/App.jsx'
import { CurrentUserProvider } from './omni/CurrentUser.jsx'
import { ConversationFieldsProvider } from './omni/ConversationFields.jsx'
import { EmailNotesProvider } from './omni/EmailNotesStore.jsx'
import { ThreadViewProvider } from './omni/ThreadView.jsx'
import { ActivityNotesPanelProvider } from './omni/ActivityNotesPanel.jsx'
import { MigrationShell } from './omni/MigrationShell.jsx'
import { ConversationSpotlight } from './omni/ConversationSpotlight.jsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MemoryRouter initialEntries={['/']}>
      <ConversationFieldsProvider>
        <EmailNotesProvider>
          <ThreadViewProvider>
            <CurrentUserProvider>
              <ActivityNotesPanelProvider mode="announce">
                <MigrationShell restart>
                  <App />
                </MigrationShell>
                <ConversationSpotlight />
              </ActivityNotesPanelProvider>
            </CurrentUserProvider>
          </ThreadViewProvider>
        </EmailNotesProvider>
      </ConversationFieldsProvider>
    </MemoryRouter>
  </StrictMode>,
)
