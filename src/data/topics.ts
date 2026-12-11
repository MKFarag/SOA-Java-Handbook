import type { TopicDetail, SectionMeta, PartType } from '../types';
import rawTopics from './generated-topics.json';
import rawSections from './generated-sections.json';

export const ALL_TOPICS: TopicDetail[] = rawTopics as unknown as TopicDetail[];
export const SECTIONS: SectionMeta[] = rawSections as unknown as SectionMeta[];

export const MAIN_SECTIONS: { part: PartType; label: string; shortLabel: string }[] = [
  { part: 'Part 1: Java Core', label: 'Java Core', shortLabel: 'Java' },
  { part: 'Part 2: Java EE & Jakarta EE', label: 'Jakarta EE', shortLabel: 'EE' },
  { part: 'Part 3: Spring Boot & Production Stack', label: 'Spring Boot', shortLabel: 'Spring' },
  { part: 'Part 4: Database Systems & Persistence', label: 'Database Systems', shortLabel: 'Database' },
  { part: 'Part 5: ACE & MQ', label: 'ACE & MQ', shortLabel: 'ACE & MQ' },
  { part: 'Part 6: ESQL', label: 'ESQL', shortLabel: 'ESQL' },
  { part: 'Part 7: ECM & FileNet', label: 'ECM & FileNet', shortLabel: 'ECM' }
];

export function getTopicById(id: string): TopicDetail | undefined {
  return ALL_TOPICS.find(t => t.id === id);
}

export function getTopicBySlug(slug: string): TopicDetail | undefined {
  return ALL_TOPICS.find(t => t.slug === slug);
}

/**
 * Map of legacy topic IDs and slugs from earlier curriculum iterations (e.g. 134-topic era)
 * to their permanent consolidated or renumbered destinations in the 127-topic architecture.
 */
export const CURRENT_TOPIC_IDS = new Set(ALL_TOPICS.map(t => t.id));

export const REBUILD_TIMESTAMP_MS = new Date('2026-11-21T19:32:50.000Z').getTime();

// Unambiguous legacy IDs that never exist in the 130-topic curriculum
export const LEGACY_ONLY_IDS = new Set([
  'topic-131-legacy', 'topic-132', 'topic-133', 'topic-134'
]);

// Single-pass, unchained old -> new mapping for stored profile bookmarks
export const OLD_TO_NEW_TOPIC_MAP: Record<string, string> = {
  'topic-131-legacy': 'topic-120',
  'topic-132': 'topic-130',
  'topic-133': 'topic-129',
  'topic-134': 'topic-130'
};

export const RETIRED_MICROSERVICE_IDS = new Set([
  'topic-120-legacy', 'topic-121-legacy', 'topic-122-legacy', 'topic-123-legacy', 'topic-124-legacy',
  'topic-125-legacy', 'topic-126-legacy', 'topic-127-legacy', 'topic-128-legacy', 'topic-129-legacy'
]);

export const MERGED_ACE_TOPIC_MAP: Record<string, string> = {
  'topic-167': 'topic-133',
  'topic-175': 'topic-174',
  'topic-132': 'topic-131',
  'topic-137': 'topic-136',
  'topic-141': 'topic-140',
  'topic-143': 'topic-146',
  'topic-164': 'topic-163',
  'topic-155': 'topic-154',
  'topic-156': 'topic-154',
  'topic-157': 'topic-154',
  'topic-158': 'topic-154',
  'topic-160': 'topic-159',
  'topic-162': 'topic-161',
  'topic-172': 'topic-168',
  'topic-169': 'topic-168',
  'topic-171': 'topic-170',
  'topic-179': 'topic-178',
  'topic-181': 'topic-180',
  'topic-183': 'topic-182',
  'topic-184': 'topic-182',
  'topic-185': 'topic-182',
  'topic-187': 'topic-186',
  'topic-189': 'topic-188',
  'topic-192': 'topic-191',
  'topic-198': 'topic-197',
  'topic-200': 'topic-199',
  'topic-201': 'topic-199',
  'topic-203': 'topic-202',
  'topic-204': 'topic-202',
  'topic-209': 'topic-208',
  'topic-211': 'topic-210',
  'topic-212': 'topic-210',
  'topic-194': 'topic-193',
  'topic-213': 'topic-173',
  'topic-304': 'topic-302',
  'topic-305': 'topic-302'
};

export function remapTopicIds(ids: string[]): string[] {
  const result = new Set<string>();
  for (const id of ids) {
    const mapped = MERGED_ACE_TOPIC_MAP[id] || id;
    if (CURRENT_TOPIC_IDS.has(mapped)) {
      result.add(mapped);
    }
  }
  return Array.from(result);
}

export const LEGACY_TOPIC_ALIASES: Record<string, string> = {
  // Merged JSP & Presentation topics
  'jsp-implicit-objects-and-standard-actions': 'topic-77',
  'jsp-syntax-elements': 'topic-77',
  'custom-jsp-tag-libraries': 'topic-78',
  'error-pages-and-exception-handling': 'topic-80',

  // Database 134-era mappings
  'topic-130-legacy': 'topic-129',
  'topic-131-legacy': 'topic-120',
  'topic-133': 'topic-129',
  'topic-134': 'topic-130',
  'java-mongodb-persistence-spring-data-properties': 'topic-130',
  'mongodb-document-store-compass-queries': 'topic-129',
  'java-mysql-persistence-spring-data-properties': 'topic-130',
  'mysql-fundamentals-queries-xampp': 'topic-120',
  'sql-vs-nosql-architecture-tradeoffs': 'topic-128',

  // Pruned Cloud/Microservices slugs (gracefully redirected to relevant core backend topics)
  'service-discovery-registration-eureka-consul': 'topic-87',
  'api-gateway-spring-cloud-gateway': 'topic-91',
  'centralized-configuration-spring-cloud-config': 'topic-90',
  'declarative-rest-clients-feign-restclient': 'topic-91',
  'distributed-tracing-micrometer-opentelemetry-zipkin': 'topic-103',
  'kafka-resilience-retryable-topics-dlt': 'topic-107',
  'transactional-outbox-pattern-cdc-debezium': 'topic-96',
  'distributed-transactions-saga-pattern': 'topic-96',
  'production-dockerization-layered-jars': 'topic-89',
  'graalvm-native-image-aot-compilation': 'topic-89',

  // ACE & MQ & ESQL Legacy Aliases (Part 5: 131-186, Part 6: 220-253)
  'scenario-start-everything-from-scratch': 'topic-176',
  'scenario-receive-json-transform-send': 'topic-154',
  'scenario-troubleshoot-and-fix': 'topic-173',
  'bip-codes-reference-directory': 'topic-219',
  'real-session-startup-walkthrough': 'topic-176',
  'mqsiprofile-and-command-console': 'topic-174',
  'mq-queue-manager-commands': 'topic-199',
  'runmqsc-and-mqsc-reference': 'topic-197',
  'mq-test-tools-amqsput-amqsget': 'topic-210',
  'mqsilist-inspecting-nodes-servers': 'topic-177',
  'mqsistart-and-mqsistop': 'topic-178',
  'mqsicreatebroker-and-deletebroker': 'topic-178',
  'integration-servers-execution-groups': 'topic-182',
  'bar-packaging-and-deployment': 'topic-188',
  'message-flow-control-commands': 'topic-191',
  'reading-and-changing-properties': 'topic-180',
  'troubleshooting-with-trace-and-logs': 'topic-193',
  'commands-cheat-sheet': 'topic-196',
  'what-is-ibm-mq-and-ace': 'topic-133',
  'key-words-and-glossary': 'topic-134',
  'runtime-architecture-on-the-machine': 'topic-133',
  'life-of-a-message-through-a-flow': 'topic-142',
  'terminals-and-message-routing': 'topic-146',
  'the-compute-node-overview': 'topic-151',
  'what-is-esql-and-where-does-it-run': 'topic-220',
  'esql-essentials-create-module': 'topic-222',
  'the-compute-node-anatomy-and-properties': 'topic-151',
  'the-message-tree-architecture': 'topic-221',
  'reading-a-field-path-decoding-json': 'topic-224',
  'writing-to-outputroot-four-ways': 'topic-227',
  'variables-data-types-and-constants': 'topic-223',
  'operators-and-conditions': 'topic-229',
  'loops-while-for-repeat': 'topic-229',
  'references-and-move': 'topic-235',
  'working-with-arrays-and-lists': 'topic-228',
  'creating-changing-and-deleting-fields': 'topic-234',
  'built-in-functions': 'topic-230',
  'cast-and-type-conversion': 'topic-231',
  'select-on-the-message-tree': 'topic-236',
  'custom-functions-and-procedures': 'topic-241',
  'environment-and-localenvironment': 'topic-237',
  'error-handling-and-exceptionlist': 'topic-240',
  'propagate-and-terminal-control': 'topic-238',
  'database-access-from-esql': 'topic-239',
  'esql-performance-best-practices': 'topic-244',
  'link-a-node-to-a-queue-manager': 'topic-168',
  'which-mq-node-do-i-use': 'topic-154',
  'connect-by-queue-manager-name': 'topic-168',
  'connect-by-policy': 'topic-170',
  'name-or-policy-decision': 'topic-170',
  'local-vs-remote-queue-manager': 'topic-168',
  'workflow-when-to-use-what': 'topic-148',
  'open-runmqsc': 'topic-197',
  'create-a-queue-manager': 'topic-199',
  'start-a-queue-manager': 'topic-199',
  'stop-a-queue-manager': 'topic-199',
  'delete-a-queue-manager': 'topic-199',
  'list-queue-managers-and-status': 'topic-199',
  'show-mq-version': 'topic-199',
  'define-a-queue': 'topic-202',
  'display-queues': 'topic-202',
  'check-queue-depth-and-status': 'topic-205',
  'alter-a-queue': 'topic-202',
  'clear-a-queue': 'topic-202',
  'delete-a-queue': 'topic-202',
  'define-and-start-a-listener': 'topic-207',
  'check-a-channel': 'topic-208',
  'put-a-test-message': 'topic-210',
  'get-a-test-message': 'topic-210',
  'browse-queue-messages': 'topic-210',
  'open-ace-command-console': 'topic-174',
  'fix-command-not-recognized': 'topic-174',
  'list-nodes-and-status': 'topic-177',
  'create-an-integration-node': 'topic-178',
  'start-an-integration-node': 'topic-178',
  'stop-an-integration-node': 'topic-178',
  'delete-an-integration-node': 'topic-178',
  'change-node-settings': 'topic-180',
  'create-an-integration-server': 'topic-182',
  'delete-an-integration-server': 'topic-182',
  'create-a-bar-file': 'topic-188',
  'deploy-a-bar-file': 'topic-190',
  'read-a-bar-file': 'topic-188',
  'start-a-message-flow': 'topic-191',
  'stop-a-message-flow': 'topic-191',
  'read-runtime-trace-and-logs': 'topic-193',
  'turn-trace-on-and-off': 'topic-193',
  'commands-summary-cheat-sheet': 'topic-196',
  'bip-codes-reference': 'topic-219',
  'sql-server-odbc-setup': 'topic-216',
  'which-transformation-node': 'topic-149',
  'which-transport-protocol': 'topic-148',
  'routing-nodes-route-vs-filter': 'topic-163',
  'floworder-node-and-execution-order': 'topic-147',
  'error-handling-in-flows': 'topic-146',
  'subflows-when-and-how-to-modularize': 'topic-138',
  'common-flow-patterns-cheat-sheet': 'topic-148',
  'start-an-integration-server': 'topic-182',
  'stop-an-integration-server': 'topic-182',
  'run-an-independent-integration-server': 'topic-186',
  'configure-integration-server-yaml': 'topic-186',
  'message-domains-and-parsing': 'topic-144',
  'reparse-with-resetcontentdescriptor': 'topic-153',
  'fileinput-node-batch-processing': 'topic-161',

  // Merged Part 5 ACE & MQ topic IDs and slugs -> surviving consolidated topics
  ...MERGED_ACE_TOPIC_MAP,
  'what-is-ibm-mq-vs-ace': 'topic-133',
  'fix-mqsi-command-not-recognized': 'topic-174',
  'ace-toolkit-4-panels': 'topic-131',
  'create-and-reference-libraries': 'topic-136',
  'create-wire-save-message-flow': 'topic-140',
  'terminals-in-out-failure-catch': 'topic-146',
  'routetolabel-and-label-nodes': 'topic-163',
  'mqinput-node': 'topic-154',
  'mqoutput-node': 'topic-154',
  'mqget-node': 'topic-154',
  'mqreply-node': 'topic-154',
  'httprequest-node': 'topic-159',
  'fileoutput-and-fileread-nodes': 'topic-161',
  'local-bindings-vs-remote-client': 'topic-168',
  'qmgr-name-vs-policy-decision': 'topic-170',
  'mqsichangeproperties-guide': 'topic-180',
  'mqsicreateexecutiongroup': 'topic-182',
  'mqsistart-and-stop-server-command': 'topic-182',
  'mqsideleteexecutiongroup': 'topic-182',
  'server-conf-yaml-configuration': 'topic-186',
  'mqsireadbar-and-mqsiapplybaroverride': 'topic-188',
  'mqsireload-and-flow-control': 'topic-191',
  'mq-object-types-overview': 'topic-197',
  'strmqm-endmqm-dltmqm': 'topic-199',
  'dspmq-and-dspmqver': 'topic-199',
  'display-queue-and-alter-qlocal': 'topic-202',
  'clear-and-delete-qlocal': 'topic-202',
  'mq-channel-authentication-dev': 'topic-208',
  'amqsget-read-test-message': 'topic-210',
  'amqsbcg-browse-without-removing': 'topic-210',
  'mqsireadlog-and-mqsiformatlog': 'topic-193',
  'mq-errors-log-var-mqm': 'topic-173',
  'ace-rest-api-project': 'topic-254',
  'restrequest-node': 'topic-254',

  // Consolidated ECM & FileNet BRD topics
  'topic-304': 'topic-302',
  'topic-305': 'topic-302',
  'translating-a-brd-to-filenet-design': 'topic-301',
  'brd-finance-accounts-payable-end-to-end-lab': 'topic-301',
  'credit-admin-brd-architecture-design': 'topic-302',
  'brd-credit-admin-end-to-end-lab': 'topic-302'
};

/**
 * Versioned profile migration: sanitizes stored completed & saved topics
 */
export function migrateProfileData(profile: any): any {
  if (!profile) return profile;
  if (profile.schemaVersion && profile.schemaVersion >= 2) {
    const sanitizedCompleted = remapTopicIds(profile.completedTopics || []);
    const sanitizedSaved = remapTopicIds(profile.savedTopics || []);
    return {
      ...profile,
      completedTopics: sanitizedCompleted,
      completedCount: sanitizedCompleted.length,
      savedTopics: sanitizedSaved,
      certificateUnlocked: sanitizedCompleted.length === ALL_TOPICS.length
    };
  }

  const rawCompleted: string[] = profile.completedTopics || [];
  const rawSaved: string[] = profile.savedTopics || [];

  const hasLegacyOnlyIds = rawCompleted.concat(rawSaved).some(id => LEGACY_ONLY_IDS.has(id));
  const isPreRebuildTimestamp = profile.lastActive && (new Date(profile.lastActive).getTime() < REBUILD_TIMESTAMP_MS);
  const isOldEra = hasLegacyOnlyIds || Boolean(isPreRebuildTimestamp);

  const migrateList = (list: string[]) => {
    const result = new Set<string>();
    for (const id of list) {
      if (isOldEra) {
        if (RETIRED_MICROSERVICE_IDS.has(id)) {
          // Drop retired microservices
          continue;
        }
        const mappedId = OLD_TO_NEW_TOPIC_MAP[id] || id;
        if (CURRENT_TOPIC_IDS.has(mappedId)) {
          result.add(mappedId);
        }
      } else {
        const baseMapped = (LEGACY_ONLY_IDS.has(id) && OLD_TO_NEW_TOPIC_MAP[id]) ? OLD_TO_NEW_TOPIC_MAP[id] : id;
        const mappedId = MERGED_ACE_TOPIC_MAP[baseMapped] || baseMapped;
        if (CURRENT_TOPIC_IDS.has(mappedId)) {
          result.add(mappedId);
        }
      }
    }
    return Array.from(result);
  };

  const migratedCompleted = migrateList(rawCompleted);
  const migratedSaved = migrateList(rawSaved);

  return {
    ...profile,
    schemaVersion: 2,
    completedTopics: migratedCompleted,
    completedCount: migratedCompleted.length,
    savedTopics: migratedSaved,
    certificateUnlocked: migratedCompleted.length === ALL_TOPICS.length
  };
}

export function resolveTopic(identifier: string): TopicDetail | undefined {
  if (!identifier) return undefined;

  // Clean leading '#', '/', whitespace and decode URI components
  let clean = '';
  try {
    clean = decodeURIComponent(identifier).trim().replace(/^[#/]+/, '').replace(/\.md$/, '').toLowerCase();
  } catch {
    clean = identifier.trim().replace(/^[#/]+/, '').replace(/\.md$/, '').toLowerCase();
  }
  if (!clean) return undefined;

  // 1. Direct ID match (case-insensitive)
  const byId = ALL_TOPICS.find(t => t.id.toLowerCase() === clean);
  if (byId) return byId;

  // 2. Direct Slug match (case-insensitive)
  const bySlug = ALL_TOPICS.find(t => t.slug.toLowerCase() === clean);
  if (bySlug) return bySlug;

  // 2b. Legacy Alias check for relocated/renumbered/merged topics
  if (LEGACY_TOPIC_ALIASES[clean]) {
    const targetId = LEGACY_TOPIC_ALIASES[clean];
    const target = ALL_TOPICS.find(t => t.id === targetId);
    if (target) return target;
  }
  if (LEGACY_TOPIC_ALIASES[`topic-${clean}`]) {
    const targetId = LEGACY_TOPIC_ALIASES[`topic-${clean}`];
    const target = ALL_TOPICS.find(t => t.id === targetId);
    if (target) return target;
  }

  // 3. Match "topic-{number}" or "t-{number}" or "topic{number}" with any digit count
  const topicNumMatch = clean.match(/^(?:topic|t)[-_]?(\d+)$/i);
  if (topicNumMatch) {
    const num = parseInt(topicNumMatch[1], 10);
    const byNum = ALL_TOPICS.find(t => t.topicNumber === num);
    if (byNum) return byNum;
  }

  // 4. Pure numeric string ("1", "01", "67", "120")
  if (/^\d+$/.test(clean)) {
    const num = parseInt(clean, 10);
    const byNum = ALL_TOPICS.find(t => t.topicNumber === num);
    if (byNum) return byNum;
  }

  // 5. Filename-style slug: "{number}-{slug}" e.g. "01-what-is-programming"
  const filePrefixMatch = clean.match(/^(\d{1,3})[-_](.+)$/);
  if (filePrefixMatch) {
    const num = parseInt(filePrefixMatch[1], 10);
    const strippedSlug = filePrefixMatch[2];
    const byStrippedSlug = ALL_TOPICS.find(t => t.slug.toLowerCase() === strippedSlug);
    if (byStrippedSlug) return byStrippedSlug;
    if (LEGACY_TOPIC_ALIASES[strippedSlug]) {
      const target = ALL_TOPICS.find(t => t.id === LEGACY_TOPIC_ALIASES[strippedSlug]);
      if (target) return target;
    }
    if (LEGACY_TOPIC_ALIASES[`topic-${num}`]) {
      const target = ALL_TOPICS.find(t => t.id === LEGACY_TOPIC_ALIASES[`topic-${num}`]);
      if (target) return target;
    }
    const byNum = ALL_TOPICS.find(t => t.topicNumber === num);
    if (byNum && (byNum.slug.toLowerCase() === strippedSlug || byNum.slug.toLowerCase().startsWith(strippedSlug))) {
      return byNum;
    }
  }

  // 6. Descriptive prefix: "topic 01: ..." or "topic 1 - ..."
  const topicPrefixMatch = clean.match(/^topic\s+(\d+)/i);
  if (topicPrefixMatch) {
    const num = parseInt(topicPrefixMatch[1], 10);
    const byNum = ALL_TOPICS.find(t => t.topicNumber === num);
    if (byNum) return byNum;
  }

  // 7. Exact Topic Title match (case-insensitive)
  const byTitle = ALL_TOPICS.find(t => t.title.toLowerCase() === clean);
  if (byTitle) return byTitle;

  return undefined;
}
