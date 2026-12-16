// @ts-check
/**
 * 集中式 JSDoc 型別契約（供全專案原生 JavaScript 嚴格靜態型別檢查使用）
 */

/** @typedef {"12" | "16" | "31" | "61" | "71" | "91" | "92" | "P" | "B"} VehicleId */
/** @typedef {"engine" | "small" | "ladder" | "tank" | "rescue" | "amb" | "cmd" | "boat"} VehicleIconKey */
/** @typedef {"fire" | "ems" | "trauma" | "rescue" | "water" | "other"} IncidentType */
/** @typedef {"c1" | "c2" | "c3"} CaseId */
/** @typedef {"" | "trap"} CallVariant */
/** @typedef {"metro" | "police" | "locate" | "pioneer"} ToolId */
/** @typedef {"d" | "c" | "r" | "s" | "f" | "b" | "v" | "t"} MessageRole */
/** @typedef {"good" | "warn" | "bad"} OutcomeLevel */
/** @typedef {"crew" | "hang" | "nodispatch"} CallEndReason */

/**
 * @typedef {string | { defaultText: string, trap?: string }} VariantText
 */

/**
 * @typedef {Object} VehicleSpec
 * @property {VehicleId} id
 * @property {string} code
 * @property {string} name
 * @property {string} purpose
 * @property {VehicleIconKey} iconKey
 */

/**
 * @typedef {Object} CaseTopic
 * @property {string} key
 * @property {string} label
 * @property {VariantText} reply
 * @property {boolean} critical
 * @property {boolean} [isInstruction]
 * @property {string | null} [requires]
 * @property {RegExp | null} [pattern]
 */

/**
 * @typedef {Object} CaseEvent
 * @property {string} id
 * @property {string} after
 * @property {number} delaySec
 * @property {string | string[]} [unless]
 * @property {VariantText} say
 */

/**
 * @typedef {Object} UrgeConfig
 * @property {number} firstSec
 * @property {number} intervalSec
 * @property {string[]} lines
 */

/**
 * @typedef {Object} NoDispatchOutcome
 * @property {string} heading
 * @property {string} text
 */

/**
 * @typedef {Object} OutcomeLine
 * @property {OutcomeLevel} level
 * @property {string} text
 */

/**
 * @typedef {Object} CaseOutcome
 * @property {string} heading
 * @property {OutcomeLine[]} lines
 */

/**
 * @typedef {Object} DispatchPlan
 * @property {VehicleId[][]} requiredGroups
 * @property {VehicleId[]} recommendedVehicles
 * @property {VehicleId[]} allowedVehicles
 * @property {[VehicleId, VehicleId]} [singlePreferredPair]
 * @property {boolean} allowMultipleAmbulances
 */

/**
 * @typedef {Object} CaseDefinition
 * @property {CaseId} id
 * @property {string} title
 * @property {IncidentType} incidentType
 * @property {number} patientCount
 * @property {string} callerName
 * @property {boolean | null} requiresAls
 * @property {string} phone
 * @property {string} squadLeader
 * @property {RegExp[]} addressPatterns
 * @property {string} addressText
 * @property {string} addressKey
 * @property {string} openingLine
 * @property {string} fallbackReply
 * @property {CaseTopic[]} topics
 * @property {CaseEvent[]} events
 * @property {number} etaSec
 * @property {number} panicChance
 * @property {string} cellLocationText
 * @property {UrgeConfig} urge
 * @property {NoDispatchOutcome} noDispatchOutcome
 * @property {string[]} panicLines
 * @property {Record<string, string>} [locationLookupKeys]
 * @property {(variant: CallVariant, session: CallSession) => DispatchPlan} getDispatchPlan
 * @property {string} dispatcherInsight
 * @property {string} dispatchRuleNote
 * @property {string[]} callerTips
 * @property {(result: CaseResult) => string} buildStory
 * @property {(result: CaseResult) => CaseOutcome} buildOutcome
 */

/**
 * @typedef {Object} ChatRule
 * @property {RegExp} pattern
 * @property {string | string[]} reply
 */

/**
 * @typedef {Object} VolunteerScriptLine
 * @property {number} delaySec
 * @property {string} text
 */

/**
 * @typedef {Object} BackgroundCue
 * @property {string} after
 * @property {number} delaySec
 * @property {string} text
 */

/**
 * @typedef {Object} EasterEggRule
 * @property {string} id
 * @property {number} priority
 * @property {boolean} [override]
 * @property {boolean} [blockIfNegated]
 * @property {RegExp} [pattern]
 * @property {string | string[]} [reply]
 * @property {string} [bgLine]
 * @property {string | ((session: CallSession) => string)} [crewLine]
 * @property {string} [arriveBg]
 * @property {string} [headTag]
 * @property {string} title
 * @property {string} desc
 * @property {string} [story]
 * @property {string} [outcome]
 * @property {string} [tip]
 */

/**
 * @typedef {Object} EasterEggSummary
 * @property {string} id
 * @property {string} title
 * @property {string} desc
 * @property {string} [tip]
 */

/**
 * @typedef {Object} DispatchFormSnapshot
 * @property {string} type
 * @property {string} addr
 * @property {string} [phone]
 * @property {string} cnt
 * @property {boolean} [als]
 * @property {string} note
 * @property {VehicleId[]} [veh]
 */

/**
 * @typedef {Object} DispatchWave
 * @property {number} dispatchedAtSec
 * @property {VehicleId[]} vehicles
 */

/**
 * @typedef {Object} CallLogEntry
 * @property {MessageRole} role
 * @property {string} text
 */

/**
 * @typedef {Object} CallSession
 * @property {CaseDefinition} caseData
 * @property {number} pickedAtMs
 * @property {number | null} dispatchedAtSec
 * @property {Set<string>} askedKeys
 * @property {CallLogEntry[]} log
 * @property {boolean} isBusy
 * @property {DispatchFormSnapshot | null} form
 * @property {Set<VehicleId>} dispatchedVehicles
 * @property {DispatchWave[]} dispatchWaves
 * @property {Record<string, number>} askedAtSec
 * @property {Record<string, number>} triggeredEvents
 * @property {string} firstDispatchedAddress
 * @property {Set<ToolId>} usedTools
 * @property {number} urgeCount
 * @property {0 | 1 | 2} arrivalStage
 * @property {number} arrivalStageAtSec
 * @property {number} etaSec
 * @property {number} lastCallerMessageMs
 * @property {number} lastBgMs
 * @property {number} panicCount
 * @property {boolean} lastTurnWasPanic
 * @property {boolean} isSoothed
 * @property {0 | 1 | 2} lostCrewStage
 * @property {0 | 1 | 2} entranceSearchStage
 * @property {number} entranceSearchAtSec
 * @property {"pre" | "late" | "no" | ""} entranceStatus
 * @property {boolean} sirenPlayed
 * @property {boolean} addressAutoFilled
 * @property {boolean} isFastForwarded
 * @property {boolean} isDone
 * @property {CallEndReason | null} endReason
 * @property {number} endSec
 * @property {boolean} hangConfirmPending
 * @property {number | null} locationRequestedAtSec
 * @property {boolean} locationCompleted
 * @property {boolean} locatedByCellTower
 * @property {string} locatedByKey
 * @property {number | null} volunteerNotifiedAtSec
 * @property {boolean} volunteerArrived
 * @property {number} volunteerArrivedAtSec
 * @property {number} volunteerScriptIndex
 * @property {boolean} volunteerBlockedAtDoor
 * @property {number} volunteerBlockedAtSec
 * @property {number} volunteerLostCount
 * @property {CallVariant} variant
 * @property {string} lastFormType
 * @property {Record<string, number>} chatRepeatCounts
 * @property {number} lostReplyCount
 * @property {Record<number, boolean>} completedBgCues
 * @property {Record<string, boolean>} completedBgActions
 * @property {Map<string, EasterEggRule>} easterEggs
 * @property {Record<string, number>} easterEggCounts
 * @property {Set<string>} sentEggRadios
 * @property {Set<string>} sentEggBgs
 * @property {Set<ReturnType<typeof setTimeout>>} pendingTimers
 */

/**
 * @typedef {Object} FormCheckResult
 * @property {boolean} [type]
 * @property {boolean} [addr]
 * @property {boolean} [addrLate]
 * @property {boolean} [cnt]
 * @property {boolean} [als]
 */

/**
 * @typedef {Object} ScoreParts
 * @property {number} info
 * @property {number} form
 * @property {number} veh
 * @property {number} time
 */

/**
 * @typedef {Object} CaseResult
 * @property {number} score
 * @property {boolean} noDispatch
 * @property {ScoreParts} parts
 * @property {number} penalty
 * @property {number} talkSec
 * @property {number} timeScore
 * @property {CallEndReason} endReason
 * @property {boolean} endedEarly
 * @property {ToolId[]} tools
 * @property {number} dispatchSec
 * @property {number} messageCount
 * @property {string[]} askedKeys
 * @property {FormCheckResult} formCheck
 * @property {DispatchFormSnapshot} form
 * @property {DispatchWave[]} waves
 * @property {CallVariant} variant
 * @property {boolean} [volunteerArrived]
 * @property {boolean} [volunteerBlocked]
 * @property {boolean} [allowMultipleAmbulances]
 * @property {boolean} [hadArgument]
 * @property {string[]} missingRequired
 * @property {VehicleId[]} excessVehicles
 * @property {EasterEggSummary[]} eggs
 * @property {boolean} hasRecommended
 * @property {string} recommendedLabel
 * @property {CallLogEntry[]} log
 * @property {number} recordedAtMs
 * @property {string[]} triggeredEventIds
 * @property {"pre" | "late" | "no" | ""} [entranceStatus]
 * @property {boolean} [locatedByCellTower]
 * @property {string} [locatedByKey]
 * @property {string} outcomeHeading
 * @property {OutcomeLine[]} outcomeLines
 * @property {string} outcomeSummary
 * @property {string} [story]
 */

/**
 * @typedef {Object} ShiftSummary
 * @property {number} averageScore
 */

export {};
