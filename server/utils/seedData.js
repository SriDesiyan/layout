const User = require('../models/User');
const Block = require('../models/Block');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');
const { calculateEstimate } = require('./effortEngine');

async function seedInitialData() {
  const userCount = await User.countDocuments();
  const blockCount = await Block.countDocuments();

  if (userCount > 0 && blockCount > 0) {
    console.log('📦 Seed skipped - database already contains data');
    return;
  }

  let manager = await User.findOne({ role: 'Manager' });
  if (!manager) {
    manager = await User.create({
      googleId: 'seed-manager-001',
      displayName: 'Sarah Chen',
      email: 'sarah.chen@layoutsync.demo',
      avatar: '',
      role: 'Manager',
      weeklyCapacity: 50,
      currentLoad: 0,
      assignedBlocks: []
    });
  }

  let engineers = await User.find({ role: 'Engineer' }).sort({ displayName: 1 });
  if (engineers.length === 0) {
    engineers = await User.insertMany([
      {
        googleId: 'seed-engineer-001',
        displayName: 'Sri Desiyan',
        email: 'sri.desiyan@layoutsync.demo',
        avatar: '',
        role: 'Engineer',
        weeklyCapacity: 40,
        currentLoad: 0,
        assignedBlocks: []
      },
      {
        googleId: 'seed-engineer-002',
        displayName: 'Hari Haran',
        email: 'hari.haran@layoutsync.demo',
        avatar: '',
        role: 'Engineer',
        weeklyCapacity: 40,
        currentLoad: 0,
        assignedBlocks: []
      },
      {
        googleId: 'seed-engineer-003',
        displayName: 'Rishikesh',
        email: 'rishikesh@layoutsync.demo',
        avatar: '',
        role: 'Engineer',
        weeklyCapacity: 40,
        currentLoad: 0,
        assignedBlocks: []
      },
      {
        googleId: 'seed-engineer-004',
        displayName: 'Alex Rivera',
        email: 'alex.rivera@layoutsync.demo',
        avatar: '',
        role: 'Engineer',
        weeklyCapacity: 40,
        currentLoad: 0,
        assignedBlocks: []
      },
      {
        googleId: 'seed-engineer-005',
        displayName: 'Linda Osei',
        email: 'linda.osei@layoutsync.demo',
        avatar: '',
        role: 'Engineer',
        weeklyCapacity: 40,
        currentLoad: 0,
        assignedBlocks: []
      },
      {
        googleId: 'seed-engineer-006',
        displayName: 'Priya Sharma',
        email: 'priya.sharma@layoutsync.demo',
        avatar: '',
        role: 'Engineer',
        weeklyCapacity: 40,
        currentLoad: 0,
        assignedBlocks: []
      }
    ]);
  }

  if (blockCount === 0) {
    const now = new Date();
    const seedBlocks = [
      // Completed blocks
      { blockName: 'Comparator_StrongARM', type: 'Analog', description: 'StrongARM latch comparator', techNode: '5nm', estimatedArea: 3000, complexity: 'Simple', baseHours: 4, status: 'Completed', engineer: engineers[0], actualHours: 4, workflowTimestamps: { startedAt: new Date(now - 15 * 86400000), drcAt: new Date(now - 13 * 86400000), lvsAt: new Date(now - 11 * 86400000), reviewAt: new Date(now - 8 * 86400000), completedAt: new Date(now - 6 * 86400000) } },
      { blockName: 'TempSensor_BJT', type: 'Analog', description: 'BJT-based on-chip temperature sensor', techNode: '7nm', estimatedArea: 2000, complexity: 'Simple', baseHours: 4, status: 'Completed', engineer: engineers[5], actualHours: 3, workflowTimestamps: { startedAt: new Date(now - 14 * 86400000), drcAt: new Date(now - 12 * 86400000), lvsAt: new Date(now - 10 * 86400000), reviewAt: new Date(now - 7 * 86400000), completedAt: new Date(now - 4 * 86400000) } },
      { blockName: 'Current_Mirror', type: 'Analog', description: 'Precision current mirror for biasing', techNode: '14nm', estimatedArea: 3500, complexity: 'Simple', baseHours: 4, status: 'Completed', engineer: engineers[2], actualHours: 5, workflowTimestamps: { startedAt: new Date(now - 13 * 86400000), drcAt: new Date(now - 11 * 86400000), lvsAt: new Date(now - 9 * 86400000), reviewAt: new Date(now - 6 * 86400000), completedAt: new Date(now - 3 * 86400000) } },
      
      // Review stage
      { blockName: 'PLL_Divider', type: 'Digital', description: 'PLL frequency divider chain', techNode: '5nm', estimatedArea: 6000, complexity: 'Simple', baseHours: 4, status: 'Review', engineer: engineers[0], actualHours: 6, workflowTimestamps: { startedAt: new Date(now - 10 * 86400000), drcAt: new Date(now - 8 * 86400000), lvsAt: new Date(now - 5 * 86400000), reviewAt: new Date(now - 2 * 86400000) } },
      { blockName: 'Bias_Generator', type: 'Analog', description: 'Global bias current generator with startup circuit', techNode: '7nm', estimatedArea: 7000, complexity: 'Medium', baseHours: 8, status: 'Review', engineer: engineers[4], actualHours: 11, workflowTimestamps: { startedAt: new Date(now - 9 * 86400000), drcAt: new Date(now - 7 * 86400000), lvsAt: new Date(now - 4 * 86400000), reviewAt: new Date(now - 1 * 86400000) } },
      { blockName: 'Reference_Circuit', type: 'Analog', description: 'Voltage reference bias network', techNode: '14nm', estimatedArea: 4500, complexity: 'Medium', baseHours: 8, status: 'Review', engineer: engineers[1], actualHours: 10, workflowTimestamps: { startedAt: new Date(now - 8 * 86400000), drcAt: new Date(now - 6 * 86400000), lvsAt: new Date(now - 3 * 86400000), reviewAt: new Date(now - 0.5 * 86400000) } },
      
      // LVS stage
      { blockName: 'BandGap_Ref', type: 'Analog', description: 'Bandgap voltage reference circuit', techNode: '5nm', estimatedArea: 4500, complexity: 'Critical', baseHours: 20, status: 'LVS', engineer: engineers[3], actualHours: 28, workflowTimestamps: { startedAt: new Date(now - 11 * 86400000), drcAt: new Date(now - 9 * 86400000), lvsAt: new Date(now - 2 * 86400000) } },
      { blockName: 'Charge_Pump', type: 'Mixed-Signal', description: 'Charge pump for PLL substrate bias', techNode: '7nm', estimatedArea: 5500, complexity: 'Complex', baseHours: 16, status: 'LVS', engineer: engineers[5], actualHours: 22, workflowTimestamps: { startedAt: new Date(now - 12 * 86400000), drcAt: new Date(now - 10 * 86400000), lvsAt: new Date(now - 1.5 * 86400000) } },
      
      // DRC stage
      { blockName: 'LDO_Regulator', type: 'Analog', description: 'Low-Dropout Regulator with bypass capacitors', techNode: '7nm', estimatedArea: 8000, complexity: 'Medium', baseHours: 8, status: 'DRC', engineer: engineers[1], actualHours: 10, workflowTimestamps: { startedAt: new Date(now - 7 * 86400000), drcAt: new Date(now - 2 * 86400000) } },
      { blockName: 'Power_Management_Unit', type: 'Mixed-Signal', description: 'DCDC converter and power sequencing', techNode: '14nm', estimatedArea: 12000, complexity: 'Critical', baseHours: 20, status: 'DRC', engineer: engineers[4], actualHours: 25, workflowTimestamps: { startedAt: new Date(now - 9 * 86400000), drcAt: new Date(now - 1 * 86400000) } },
      
      // In Progress stage
      { blockName: 'VCO_Core', type: 'Analog', description: 'Voltage-Controlled Oscillator core layout', techNode: '5nm', estimatedArea: 12500, complexity: 'Complex', baseHours: 16, status: 'In Progress', engineer: engineers[0], actualHours: 18, workflowTimestamps: { startedAt: new Date(now - 8 * 86400000) } },
      { blockName: 'DAC_R2R', type: 'Mixed-Signal', description: 'R2R ladder DAC with buffered output', techNode: '14nm', estimatedArea: 15000, complexity: 'Complex', baseHours: 16, status: 'In Progress', engineer: engineers[2], actualHours: 14, workflowTimestamps: { startedAt: new Date(now - 7 * 86400000) } },
      { blockName: 'ADC_SAR', type: 'Mixed-Signal', description: '12-bit SAR ADC with auto-calibration', techNode: '5nm', estimatedArea: 22000, complexity: 'Critical', baseHours: 20, status: 'In Progress', engineer: engineers[3], actualHours: 30, workflowTimestamps: { startedAt: new Date(now - 9 * 86400000) } },
      { blockName: 'OTA_Folded', type: 'Analog', description: 'Folded-cascode OTA for pipeline stages', techNode: '7nm', estimatedArea: 5000, complexity: 'Medium', baseHours: 8, status: 'In Progress', engineer: engineers[1], actualHours: 9, workflowTimestamps: { startedAt: new Date(now - 5 * 86400000) } },
      { blockName: 'Low_Noise_Amplifier', type: 'Analog', description: 'LNA with on-chip matching network', techNode: '5nm', estimatedArea: 6000, complexity: 'Complex', baseHours: 16, status: 'In Progress', engineer: engineers[5], actualHours: 19, workflowTimestamps: { startedAt: new Date(now - 6 * 86400000) } },
      
      // Not Started
      { blockName: 'IO_Pad_Ring', type: 'Digital', description: 'ESD-protected I/O pad ring layout', techNode: '14nm', estimatedArea: 50000, complexity: 'Complex', baseHours: 16, status: 'Not Started', engineer: null, actualHours: 0, workflowTimestamps: {} },
      { blockName: 'ClockGen_PLL', type: 'Mixed-Signal', description: 'Full PLL-based clock generation block', techNode: '5nm', estimatedArea: 30000, complexity: 'Critical', baseHours: 20, status: 'Not Started', engineer: null, actualHours: 0, workflowTimestamps: {} },
      { blockName: 'SRAM_Interface', type: 'Digital', description: 'Memory interface controller and address decoder', techNode: '7nm', estimatedArea: 18000, complexity: 'Complex', baseHours: 16, status: 'Not Started', engineer: null, actualHours: 0, workflowTimestamps: {} },
      { blockName: 'Differential_Pair', type: 'Analog', description: 'Differential pair with active load', techNode: '5nm', estimatedArea: 3500, complexity: 'Medium', baseHours: 8, status: 'Not Started', engineer: null, actualHours: 0, workflowTimestamps: {} },
      { blockName: 'Voltage_Regulator', type: 'Analog', description: 'Linear voltage regulator with current limiting', techNode: '14nm', estimatedArea: 5000, complexity: 'Medium', baseHours: 8, status: 'Not Started', engineer: null, actualHours: 0, workflowTimestamps: {} },
      { blockName: 'ADC_Controller', type: 'Digital', description: 'ADC sequencer and result aggregator', techNode: '7nm', estimatedArea: 4000, complexity: 'Simple', baseHours: 4, status: 'Not Started', engineer: null, actualHours: 0, workflowTimestamps: {} },
      { blockName: 'DAC_Buffer', type: 'Analog', description: 'Output buffer for DAC with swing limiting', techNode: '14nm', estimatedArea: 4500, complexity: 'Simple', baseHours: 4, status: 'Not Started', engineer: null, actualHours: 0, workflowTimestamps: {} }
    ];

    for (const item of seedBlocks) {
      const estimatedHours = calculateEstimate(item.complexity, item.baseHours);
      const block = await Block.create({
        blockName: item.blockName,
        type: item.type,
        description: item.description,
        techNode: item.techNode,
        estimatedArea: item.estimatedArea,
        complexity: item.complexity,
        baseHours: item.baseHours,
        estimatedHours,
        actualHours: item.actualHours,
        status: item.status,
        assignedEngineer: item.engineer?._id || null,
        createdBy: manager._id,
        workflowTimestamps: item.workflowTimestamps,
        reviewComments: '',
        rejectionComment: ''
      });

      if (item.engineer) {
        await User.findByIdAndUpdate(item.engineer._id, {
          $addToSet: { assignedBlocks: block._id },
          $inc: { currentLoad: block.status === 'Completed' ? 0 : estimatedHours }
        });

        // Create activity records for each block
        await Activity.create({
          actor: manager._id,
          role: 'Manager',
          action: 'Assigned',
          block: block._id,
          previousState: 'Not Started',
          newState: block.status
        });
        
        // Create additional activity records for blocks that have progressed
        if (block.status === 'In Progress' || block.status === 'DRC' || block.status === 'LVS' || block.status === 'Review' || block.status === 'Completed') {
          await Activity.create({
            actor: item.engineer._id,
            role: 'Engineer',
            action: 'Started',
            block: block._id,
            previousState: 'Not Started',
            newState: 'In Progress'
          });
        }

        if (block.status === 'DRC' || block.status === 'LVS' || block.status === 'Review' || block.status === 'Completed') {
          await Activity.create({
            actor: item.engineer._id,
            role: 'Engineer',
            action: 'Advanced',
            block: block._id,
            previousState: 'In Progress',
            newState: 'DRC'
          });
        }

        if (block.status === 'LVS' || block.status === 'Review' || block.status === 'Completed') {
          await Activity.create({
            actor: item.engineer._id,
            role: 'Engineer',
            action: 'Advanced',
            block: block._id,
            previousState: 'DRC',
            newState: 'LVS'
          });
        }

        if (block.status === 'Review' || block.status === 'Completed') {
          await Activity.create({
            actor: item.engineer._id,
            role: 'Engineer',
            action: 'Advanced',
            block: block._id,
            previousState: 'LVS',
            newState: 'Review'
          });
        }

        if (block.status === 'Completed') {
          await Activity.create({
            actor: manager._id,
            role: 'Manager',
            action: 'Approved',
            block: block._id,
            previousState: 'Review',
            newState: 'Completed'
          });
        }
      }

      // Create notifications for blocks in Review or Completed status
      if (block.status === 'Review') {
        await Notification.create({
          recipient: manager._id,
          type: 'review',
          title: 'Review Ready',
          message: `${block.blockName} is ready for review. Current status: ${block.status}`,
          relatedBlock: block._id
        });
      } else if (block.status === 'Completed') {
        await Notification.create({
          recipient: manager._id,
          type: 'approval',
          title: 'Block Completed',
          message: `${block.blockName} has been completed and approved`,
          relatedBlock: block._id
        });
      }
    }

    console.log(`✅ Seeded ${seedBlocks.length} blocks with realistic semiconductor data`);
  }
}

module.exports = { seedInitialData };
