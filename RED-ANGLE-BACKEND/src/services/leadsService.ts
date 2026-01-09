// import { LeadStage } from "@prisma/client";
// import prisma from "../config/prisma";

// type LeadForStats = {
//   lead: {
//     currentStage: LeadStage;
//     updatedAt: Date | null;
//   };
// }; 

// const stageToKanbanMap: Record<LeadStage, string> = {
//   Lead: "To Do",
//   Quotation: "In Progress",
//   Confirmation: "In Review",
//   Finalised: "Done",
// };

// export type LeadKanbanStatus =
//   | "To Do"
//   | "In Progress"
//   | "In Review"
//   | "Done";

// class LeadsService {
//   async createLead(data: any, createdBy: number) {
//     const { assigneeId, ...leadData } = data;
//     const creator = await prisma.user.findUnique({
//       where: { userId: createdBy },
//       select: { role: true },
//     });

//     if (!creator) {
//       throw new Error("Creator user not found");
//     }

//     const lead = await prisma.leadsDetail.create({
//       data: {
//         ...leadData,
//         createdBy,
//         currentStage: "Lead",
//         status: stageToKanbanMap["Lead"],
//       },
//     });

//     if (creator.role === "partner") {
//       await prisma.leadEmployee.create({
//         data: {
//           leadId: lead.leadId,
//           employeeId: createdBy,
//           createdBy: createdBy,
//         },
//       });
//     }

//     if (creator.role === "admin" && assigneeId) {
//       const employeeExists = await prisma.employeesDetail.findUnique({
//         where: { employeeId: assigneeId },
//       });

//       if (!employeeExists) {
//         throw new Error("Assignee employee does not exist");
//       }

//       await prisma.leadEmployee.create({
//         data: {
//           leadId: lead.leadId,
//           employeeId: assigneeId,
//           createdBy: createdBy,
//         },
//       });
//       await prisma.leadsDetail.update({
//         where: { leadId: lead.leadId },
//         data: {
//           status: "assigned",
//         }})
//     }

//     return await prisma.leadsDetail.findUnique({
//       where: { leadId: lead.leadId },
//       include: {
//         leadEmployee: true,
//       },
//     });
//   }
//   async bulkCreate(leads: any[], createdBy: number) {
//     if (!Array.isArray(leads) || leads.length === 0) return [];

//     const createdLeads = [];

//     for (const lead of leads) {
//       const { assigneeId, ...leadData } = lead;

//       const createdLead = await prisma.leadsDetail.create({
//         data: {
//           ...leadData,
//           createdBy,
//           currentStage: "Lead",
//           status: stageToKanbanMap["Lead"], // use proper string mapping
//         },
//       });

//       if (assigneeId) {
//         const employeeExists = await prisma.employeesDetail.findUnique({
//           where: { employeeId: assigneeId },
//         });
//         if (employeeExists) {
//           await prisma.leadEmployee.create({
//             data: {
//               leadId: createdLead.leadId,
//               employeeId: assigneeId,
//               createdBy,
//             },
//           });
//         }
//       }

//       createdLeads.push(createdLead);
//     }

//     return createdLeads;
//   }
  
//   async assignEmployeeToLead(
//     leadId: number,
//     employeeId: number,
//     adminId: number,
//     data: any
//   ) {
//     console.log(adminId)
//     await prisma.leadsDetail.update({
//       where: { leadId },
//       data: {
//         status: "assigned",}
//       })
//     return await prisma.leadEmployee.create({
//       data: {
//         leadId,
//         employeeId,
//         createdBy: adminId,
//         ...data,
//         EstimatedDuration: data.EstimatedDuration
//           ? Number(data.EstimatedDuration)
//           : null
//       }
//     });
//   }

//   async getAllLeads(
//     page: number,
//     limit: number,
//     skip: number,
//     search: string = ""
//   ) {
//     const whereCondition: any = {
//       isDeleted: false,
//     };

//     if (search) {
//       whereCondition.OR = [
//         { firstName: { contains: search, mode: "insensitive" } },
//         { lastName: { contains: search, mode: "insensitive" } },
//         { email: { contains: search, mode: "insensitive" } },
//         { contactNumber: { contains: search, mode: "insensitive" } },
//       ];
//     }

//     return await prisma.leadsDetail.findMany({
//       where: whereCondition,
//       orderBy: { leadId: "desc" },
//       skip,
//       take: limit,

//       select: {
//         leadId: true,
//         firstName: true,
//         lastName: true,
//         email: true,
//         contactNumber: true,
//         eventType: true,
//         eventDate: true,
//         budget: true,
//         leadSource: true,
//         priority: true,
//         currentStage: true,
//         status: true,
//         createdTime: true,
//         address: true,
//         createdByUser: {
//           select: {
//             userId: true,
//             email: true,
//             role: true,
//           },
//         },
//         leadEmployee: {
//           select: {
//             leadEmployeeId: true,
//             taskName: true,
//             description: true,
//             EstimatedDuration: true,
//             priority: true,
//             deadline: true,
//             employee: {
//               select: {
//                 employeeId: true,
//                 firstName: true,
//                 lastName: true,
//                 user: {
//                   select: {
//                     role: true,
//                   },
//                 },
//               },
//             },
//           },
//         },
//       },
//     });
//   }

//   async getLeadsByEmployeeId(employeeId: number) {
//   return await prisma.leadsDetail.findMany({
//     where: {
//       isDeleted: false,
//       leadEmployee: {
//         some: {
//           employeeId: employeeId,
//         },
//       },
//     },

//     select: {
//       leadId: true,
//       firstName: true,
//       lastName: true,
//       email: true,
//       contactNumber: true,
//       currentStage: true,
//       status: true,
//       createdTime: true,

//       createdByUser: {
//         select: {
//           userId: true,
//           role: true,
//         },
//       },

//       leadEmployee: {
//         where: {
//           employeeId: employeeId,
//         },
//         select: {
//           leadEmployeeId: true,
//           taskName: true,
//           deadline: true,
//           priority: true,
//         },
//       },
//     },
//   });
// }


//   async getLeadById(leadId: number) {
//     return await prisma.leadsDetail.findUnique({
//       where: { leadId },
//       include: {
//         leadEmployee: true,
//       },
//     });
//   }
// async getTasksByEmployee(employeeId: number) {
//   const tasks = await prisma.leadEmployee.findMany({
//     where: { employeeId },
//     select: {
//       leadEmployeeId: true,
//       taskName: true,
//       deadline: true,
//       EstimatedDuration: true,
//       priority: true,
//       createdBy: true,

//       lead: {
//         select: {
//           leadId: true,
//           currentStage: true,
//           firstName: true,
//           lastName: true,
//         },
//       },
//     },
//     orderBy: {
//       deadline: "asc",
//     },
//   });

//   // Collect unique creator userIds
//   const creatorIds = Array.from(
//     new Set(tasks.map(t => t.createdBy).filter(Boolean))
//   ) as number[];

//   const users = await prisma.user.findMany({
//     where: {
//       userId: { in: creatorIds },
//     },
//     select: {
//       userId: true,
//       email: true,
//       role: true,
//     },
//   });

//   const userMap = Object.fromEntries(
//     users.map(u => [u.userId, u])
//   );

//   return tasks.map(task => ({
//     taskId: task.leadEmployeeId,
//     taskName: task.taskName,
//     dueDate: task.deadline,
//     estimatedDuration: task.EstimatedDuration,
//     priority: task.priority,
//     status: task.lead.currentStage,
//     lead: {
//       leadId: task.lead.leadId,
//       currentStage: task.lead.currentStage,
//       firstName: task.lead.firstName,
//       lastName: task.lead.lastName,
//     },
//     assignedBy: task.createdBy
//       ? userMap[task.createdBy]
//       : null,
//   }));
// }

//   async updateLead(
//     leadId: number,
//     data: any,
//     updatedBy: number
//   ) {
//     const { assigneeId, currentStage, ...leadData } = data;

//     return await prisma.$transaction(async (tx) => {

//       const existingLead = await tx.leadsDetail.findFirst({
//         where: {
//           leadId,
//           isDeleted: false,
//         },
//       });

//       if (!existingLead) {
//         throw new Error(`Lead with ID ${leadId} not found or deleted`);
//       }

//       if (assigneeId) {
//         const employeeExists = await tx.employeesDetail.findUnique({
//           where: { employeeId: assigneeId },
//         });

//         if (!employeeExists) {
//           throw new Error("Assignee employee does not exist");
//         }

//         await tx.leadEmployee.upsert({
//           where: {
//             leadId_employeeId: {
//               leadId,
//               employeeId: assigneeId,
//             },
//           },
//           update: {
//             employeeId: assigneeId,
//           },
//           create: {
//             leadId,
//             employeeId: assigneeId,
//             createdBy: updatedBy,
//           },
//         });
//       }

//       const updateData: any = {
//         ...leadData,
//         updatedBy,
//         updatedAt: new Date(),
//       };

//       if (currentStage) {
//         updateData.currentStage = currentStage as LeadStage;
//         updateData.status =
//           stageToKanbanMap[currentStage as LeadStage];
//       }

//       return await tx.leadsDetail.update({
//         where: { leadId },
//         data: updateData,
//       });
//     });
//   }

//   async deleteLead(leadId: number) {
//     return await prisma.leadsDetail.update({
//       where: { leadId },
//       data: {
//         isDeleted: true,
//         isActive: false,
//       },
//     });
//   }

//   async countLeadsByEmployeeWithInterval(employeeId: number, start: Date, end: Date) {
//     const totalLeads = await prisma.leadEmployee.count({
//       where: {
//         employeeId,
//         lead: {
//           updatedAt: {
//             gte: start,
//             lte: end,
//           },
//           isDeleted: false,
//         },
//       },
//     });
//     const finalizedLeads = await prisma.leadEmployee.count({
//       where: {
//         employeeId,
//         lead: {
//           currentStage: "Finalised",
//           isDeleted: false,
//         },
//       },
//     });
//     return { totalLeads, finalizedLeads };
//   }

//   async getAdminLeadStats(employeeId?: number) {
//     const total = await prisma.leadsDetail.count({
//       where: { isDeleted: false },
//     });
//     const completed = await prisma.leadsDetail.count({
//       where: { currentStage: "Finalised", isDeleted: false },
//     });
//     const ongoing = await prisma.leadsDetail.count({
//       where: { currentStage: { not: "Finalised" }, isDeleted: false },
//     });
//     //overdue leads
//     const today = new Date();
//   const overdue = await prisma.leadEmployee.count({
//     where: {
//       deadline: { lt: today },
//       lead: {
//         isDeleted: false,
//         currentStage: { not: "Finalised" },
//       },
//       ...(employeeId && { employeeId }),
//     },
//   });
//   //total task
//   const totalTasks = await prisma.leadEmployee.count({
//   where: {
//     lead: { isDeleted: false },
//     ...(employeeId && { employeeId }),
//   },
// });
// //completed task
// const completedTasks = await prisma.leadEmployee.count({
//   where: {
//     lead: {
//       currentStage: "Finalised",
//       isDeleted: false,
//     },
//     ...(employeeId && { employeeId }),
//   },
// });




//     let totalEarnings = 0;
//     if (employeeId) {
//       const invoices = await prisma.invoices.findMany({
//         where: {
//           lead: {
//             leadEmployee: {
//               some: { employeeId },
//             },
//           },
//           status: "Paid",
//         },
//         select: {
//           plan: true,
//           lead: {
//             select: {
//               leadEmployee: {
//                 where: { employeeId },
//                 select: {
//                   employee: { select: { commission: true } },
//                 },
//               },
//               budget: true,
//             },
//           },
//         },
//       });
//       invoices.forEach(inv => {
//         const commission =
//           inv.lead.leadEmployee[0]?.employee?.commission ?? 0;
//         const budget = Number(inv.lead.budget ?? 0);
//         totalEarnings += (budget * Number(commission)) / 100;
//       });
//     }

//     return { total, completed, ongoing, totalEarnings, overdue, totalTasks, completedTasks };
//   }

//   async countLeadsByUserMonthWise(
//     userId: number,
//     start?: Date,
//     end?: Date
//   ) {
//     const now = new Date();
//     const startDate = start ?? new Date(now.getFullYear(), 0, 1);
//     const endDate = end ?? new Date(now.getFullYear(), 11, 31, 23, 59, 59,999);
//     const user = await prisma.user.findUnique({
//       where: { userId },
//       select: { role: true },
//     });
//     if (!user) {
//       throw new Error("User not found");
//     }
//     let leads: LeadForStats[] = [];
//     if (user.role === "employee") {
//       leads = await prisma.leadEmployee.findMany({
//         where: {
//           employeeId: userId,
//           lead: {
//             isDeleted: false,
//             updatedAt: {
//               gte: startDate,
//               lte: endDate,
//             },
//             createdTime: {
//               gte: startDate,
//               lte: endDate,
//             },
//           },
//         },
//         select: {
//           lead: {
//             select: {
//               currentStage: true,
//               updatedAt: true,
//             },
//           },
//         },
//       });
//     }
//     if (user.role === "partner") {
//       const partnerLeads =
//         await prisma.leadsDetail.findMany({
//           where: {
//             createdBy: userId,
//             isDeleted: false,
//             updatedAt: {
//               gte: startDate,
//               lte: endDate,
//             },
//             createdTime: {
//               gte: startDate,
//               lte: endDate,
//             },
//           },
//           select: {
//             currentStage: true,
//             updatedAt: true,
//           },
//         });
//       leads = partnerLeads.map(lead => ({ lead }));
//     }
//     const monthStats: Record<
//       string,
//       { totalLeads: number; finalizedLeads: number }
//     > = {};
//     leads
//       .filter(l => l.lead.updatedAt !== null)
//       .forEach(l => {
//         const date = l.lead.updatedAt!;
//         const monthKey = `${date.getFullYear()}-${String(
//           date.getMonth() + 1
//         ).padStart(2, "0")}`;
//         if (!monthStats[monthKey]) {
//           monthStats[monthKey] = {
//             totalLeads: 0,
//             finalizedLeads: 0,
//           };
//         }
//         monthStats[monthKey].totalLeads += 1;
//         if (l.lead.currentStage === "Finalised") {
//           monthStats[monthKey].finalizedLeads += 1;
//         }
//       });
//     return Object.entries(monthStats).map(
//       ([month, stats]) => ({
//         month,
//         totalLeads: stats.totalLeads,
//         finalizedLeads: stats.finalizedLeads,
//       })
//     );
//   }
// async getLeadEarningsForPartner(userId: number) {
//   const leads = await prisma.leadsDetail.findMany({
//     where: { createdBy: userId, isDeleted: false },
//     select: {
//       leadId: true,
//       firstName: true,
//       lastName: true,
//       createdTime: true,
//       budget: true,
//       invoices: {
//         where: { status: "Paid" }, // only paid invoices
//         select: { status: true },
//         orderBy: { createdAt: "desc" },
//       },
//       leadEmployee: {
//         select: {
//           employee: { select: { commission: true } }
//         }
//       },
//     },
//   });

//   const results = leads.map(lead => {
//     const commission = Number(lead.leadEmployee[0]?.employee?.commission ?? 0);
//     const projectValue = Number(lead.budget ?? 0);
//     const earning = (projectValue * commission) / 100;

//     const status = lead.invoices.length > 0 ? "Paid" : "Unpaid";

//     return {
//       leadId: lead.leadId,
//       leadName: `${lead.firstName ?? ""} ${lead.lastName ?? ""}`.trim(),
//       createdDate: lead.createdTime,
//       projectValue,
//       earning,
//       status,
//     };
//   });

//   const totalEarnings = results.reduce((sum, r) => sum + r.earning, 0);

//   return { results, totalEarnings };
// }

// async updateEmployeeOnly(leadId: number, employeeId: number) {
//   const assignment = await prisma.leadEmployee.findFirst({
//     where: { leadId },
//   });

//   if (!assignment) {
//     throw new Error("No assignment found for this lead");
//   }

//   return await prisma.leadEmployee.update({
//     where: { leadEmployeeId: assignment.leadEmployeeId },
//     data: { employeeId },
//   });
// }
// }
// export default new LeadsService();


import { LeadStage } from "@prisma/client";
import prisma from "../config/prisma";

type LeadForStats = {
  lead: {
    currentStage: LeadStage;
    updatedAt: Date | null;
  };
}; 

type LeadForStatsNonNull = {
  lead: {
    currentStage: LeadStage;
    updatedAt: Date;
  };
};


const stageToKanbanMap: Record<LeadStage, string> = {
  Lead: "To Do",
  Quotation: "In Progress",
  Confirmation: "In Review",
  Finalised: "Done",
};

export type LeadKanbanStatus =
  | "To Do"
  | "In Progress"
  | "In Review"
  | "Done";

class LeadsService {
  async createLead(data: any, createdBy: number) {
    const { assigneeId, ...leadData } = data;
    const creator = await prisma.user.findUnique({
      where: { userId: createdBy },
      select: { role: true },
    });

    if (!creator) {
      throw new Error("Creator user not found");
    }

    const lead = await prisma.leadsDetail.create({
      data: {
        ...leadData,
        createdBy,
        currentStage: "Lead",
        status: stageToKanbanMap["Lead"],
      },
    });

    if (creator.role === "partner") {
      await prisma.leadEmployee.create({
        data: {
          leadId: lead.leadId,
          employeeId: createdBy,
          createdBy: createdBy,
        },
      });
    }

    if (creator.role === "admin" && assigneeId) {
      const employeeExists = await prisma.employeesDetail.findUnique({
        where: { employeeId: assigneeId },
      });

      if (!employeeExists) {
        throw new Error("Assignee employee does not exist");
      }

      await prisma.leadEmployee.create({
        data: {
          leadId: lead.leadId,
          employeeId: assigneeId,
          createdBy: createdBy,
        },
      });
      await prisma.leadsDetail.update({
        where: { leadId: lead.leadId },
        data: {
          status: "assigned",
        }})
    }

    return await prisma.leadsDetail.findUnique({
      where: { leadId: lead.leadId },
      include: {
        leadEmployee: true,
      },
    });
  }
  async bulkCreate(leads: any[], createdBy: number) {
    if (!Array.isArray(leads) || leads.length === 0) return [];

    const createdLeads = [];

    for (const lead of leads) {
      const { assigneeId, ...leadData } = lead;

      const createdLead = await prisma.leadsDetail.create({
        data: {
          ...leadData,
          createdBy,
          currentStage: "Lead",
          status: stageToKanbanMap["Lead"], // use proper string mapping
        },
      });

      if (assigneeId) {
        const employeeExists = await prisma.employeesDetail.findUnique({
          where: { employeeId: assigneeId },
        });
        if (employeeExists) {
          await prisma.leadEmployee.create({
            data: {
              leadId: createdLead.leadId,
              employeeId: assigneeId,
              createdBy,
            },
          });
        }
      }

      createdLeads.push(createdLead);
    }

    return createdLeads;
  }
  
  async assignEmployeeToLead(
    leadId: number,
    employeeId: number,
    adminId: number,
    data: any
  ) {
    console.log(adminId)
    await prisma.leadsDetail.update({
      where: { leadId },
      data: {
        status: "assigned",}
      })
    return await prisma.leadEmployee.create({
      data: {
        leadId,
        employeeId,
        createdBy: adminId,
        ...data,
        EstimatedDuration: data.EstimatedDuration
          ? Number(data.EstimatedDuration)
          : null
      }
    });
  }

  async getAllLeads(
    page: number,
    limit: number,
    skip: number,
    search: string = ""
  ) {
    const whereCondition: any = {
      isDeleted: false,
    };

    if (search) {
      whereCondition.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { contactNumber: { contains: search, mode: "insensitive" } },
      ];
    }

    return await prisma.leadsDetail.findMany({
      where: whereCondition,
      orderBy: { leadId: "desc" },
      skip,
      take: limit,

      select: {
        leadId: true,
        firstName: true,
        lastName: true,
        email: true,
        contactNumber: true,
        eventType: true,
        eventDate: true,
        budget: true,
        leadSource: true,
        priority: true,
        currentStage: true,
        status: true,
        createdTime: true,
        address: true,
        createdByUser: {
          select: {
            userId: true,
            email: true,
            role: true,
          },
        },
        leadEmployee: {
          select: {
            leadEmployeeId: true,
            taskName: true,
            description: true,
            EstimatedDuration: true,
            priority: true,
            deadline: true,
            employee: {
              select: {
                employeeId: true,
                firstName: true,
                lastName: true,
                user: {
                  select: {
                    role: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  async getLeadsByEmployeeId(employeeId: number) {
  return await prisma.leadsDetail.findMany({
    where: {
      isDeleted: false,
      leadEmployee: {
        some: {
          employeeId: employeeId,
        },
      },
    },

    select: {
      leadId: true,
      firstName: true,
      lastName: true,
      email: true,
      contactNumber: true,
      currentStage: true,
      status: true,
      createdTime: true,

      createdByUser: {
        select: {
          userId: true,
          role: true,
        },
      },

      leadEmployee: {
        where: {
          employeeId: employeeId,
        },
        select: {
          leadEmployeeId: true,
          taskName: true,
          deadline: true,
          priority: true,
        },
      },
    },
  });
}


  async getLeadById(leadId: number) {
    return await prisma.leadsDetail.findUnique({
      where: { leadId },
      include: {
        leadEmployee: true,
      },
    });
  }
async getTasksByEmployee(employeeId: number) {
  const tasks = await prisma.leadEmployee.findMany({
    where: { employeeId },
    select: {
      leadEmployeeId: true,
      taskName: true,
      deadline: true,
      EstimatedDuration: true,
      priority: true,
      createdBy: true,

      lead: {
        select: {
          leadId: true,
          currentStage: true,
          firstName: true,
          lastName: true,
        },
      },
    },
    orderBy: {
      deadline: "asc",
    },
  });

  // Collect unique creator userIds
  const creatorIds = Array.from(
    new Set(tasks.map(t => t.createdBy).filter(Boolean))
  ) as number[];

  const users = await prisma.user.findMany({
    where: {
      userId: { in: creatorIds },
    },
    select: {
      userId: true,
      email: true,
      role: true,
    },
  });

  const userMap = Object.fromEntries(
    users.map(u => [u.userId, u])
  );

  return tasks.map(task => ({
    taskId: task.leadEmployeeId,
    taskName: task.taskName,
    dueDate: task.deadline,
    estimatedDuration: task.EstimatedDuration,
    priority: task.priority,
    status: task.lead.currentStage,
    lead: {
      leadId: task.lead.leadId,
      currentStage: task.lead.currentStage,
      firstName: task.lead.firstName,
      lastName: task.lead.lastName,
    },
    assignedBy: task.createdBy
      ? userMap[task.createdBy]
      : null,
  }));
}

async updateLead(
  leadId: number,
  data: any,
  updatedBy: number
) {
  const { assigneeId, currentStage, ...leadData } = data;

  return prisma.$transaction(async (tx) => {
    const existingLead = await tx.leadsDetail.findFirst({
      where: { leadId, isDeleted: false },
    });

    if (!existingLead) {
      throw new Error(`Lead with ID ${leadId} not found or deleted`);
    }

    if (assigneeId) {
      const employeeExists = await tx.employeesDetail.findUnique({
        where: { employeeId: assigneeId },
      });
      if (!employeeExists) {
        throw new Error("Assignee employee does not exist");
      }

      await tx.leadEmployee.upsert({
        where: {
          leadId_employeeId: { leadId, employeeId: assigneeId },
        },
        update: { employeeId: assigneeId },
        create: {
          leadId,
          employeeId: assigneeId,
          createdBy: updatedBy,
        },
      });
    }

    const updateData: any = {
      ...leadData,
      updatedBy,
      updatedAt: new Date(),
    };

    // ✅ stage update ONLY when provided
    if (currentStage !== undefined) {
      if (!Object.keys(stageToKanbanMap).includes(currentStage)) {
        throw new Error(`Invalid stage: ${currentStage}`);
      }

      updateData.currentStage = currentStage as LeadStage;
      updateData.status = stageToKanbanMap[currentStage as LeadStage];
    }

    return tx.leadsDetail.update({
      where: { leadId },
      data: updateData,
    });
  });
}


  async deleteLead(leadId: number) {
    return await prisma.leadsDetail.update({
      where: { leadId },
      data: {
        isDeleted: true,
        isActive: false,
      },
    });
  }

  async countLeadsByEmployeeWithInterval(employeeId: number, start: Date, end: Date) {
    const totalLeads = await prisma.leadEmployee.count({
      where: {
        employeeId,
        lead: {
          updatedAt: {
            gte: start,
            lte: end,
          },
          isDeleted: false,
        },
      },
    });
    const finalizedLeads = await prisma.leadEmployee.count({
      where: {
        employeeId,
        lead: {
          currentStage: "Finalised",
          isDeleted: false,
        },
      },
    });
    return { totalLeads, finalizedLeads };
  }

  async getAdminLeadStats(employeeId?: number) {
    const total = await prisma.leadsDetail.count({
      where: { isDeleted: false },
    });
    const completed = await prisma.leadsDetail.count({
      where: { currentStage: "Finalised", isDeleted: false },
    });
    const ongoing = await prisma.leadsDetail.count({
      where: { currentStage: { not: "Finalised" }, isDeleted: false },
    });
    //overdue leads
    const today = new Date();
  const overdue = await prisma.leadEmployee.count({
    where: {
      deadline: { lt: today },
      lead: {
        isDeleted: false,
        currentStage: { not: "Finalised" },
      },
      ...(employeeId && { employeeId }),
    },
  });
  //total task
  const totalTasks = await prisma.leadEmployee.count({
  where: {
    lead: { isDeleted: false },
    ...(employeeId && { employeeId }),
  },
});
//completed task
const completedTasks = await prisma.leadEmployee.count({
  where: {
    lead: {
      currentStage: "Finalised",
      isDeleted: false,
    },
    ...(employeeId && { employeeId }),
  },
});




    let totalEarnings = 0;
    if (employeeId) {
      const invoices = await prisma.invoices.findMany({
        where: {
          lead: {
            leadEmployee: {
              some: { employeeId },
            },
          },
          status: "Paid",
        },
        select: {
          plan: true,
          lead: {
            select: {
              leadEmployee: {
                where: { employeeId },
                select: {
                  employee: { select: { commission: true } },
                },
              },
              budget: true,
            },
          },
        },
      });
      invoices.forEach(inv => {
        const commission =
          inv.lead.leadEmployee[0]?.employee?.commission ?? 0;
        const budget = Number(inv.lead.budget ?? 0);
        totalEarnings += (budget * Number(commission)) / 100;
      });
    }

    return { total, completed, ongoing, totalEarnings, overdue, totalTasks, completedTasks };
  }

async countLeadsByUserMonthWise(
  userId: number,
  start?: Date,
  end?: Date
) {
  const now = new Date();
  const startDate = start ?? new Date(now.getFullYear(), 0, 1);
  const endDate =
    end ?? new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);

  const user = await prisma.user.findUnique({
    where: { userId },
    select: { role: true },
  });

  if (!user) {
    throw new Error("User not found");
  }

  let leads: LeadForStats[] = [];

  /* ✅ EMPLOYEE FIX */
  if (user.role === "employee") {
    const employee = await prisma.employeesDetail.findUnique({
      where: { userId },
      select: { employeeId: true },
    });

    if (!employee) return [];

    leads = await prisma.leadEmployee.findMany({
      where: {
        employeeId: employee.employeeId, // ✅ FIX
        lead: {
          isDeleted: false,
          updatedAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      },
      select: {
        lead: {
          select: {
            currentStage: true,
            updatedAt: true,
          },
        },
      },
    });
  }

  /* PARTNER (ALREADY CORRECT) */
  if (user.role === "partner") {
    const partnerLeads = await prisma.leadsDetail.findMany({
      where: {
        createdBy: userId,
        isDeleted: false,
        updatedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        currentStage: true,
        updatedAt: true,
      },
    });

    leads = partnerLeads.map((lead) => ({ lead }));
  }

  /* SAFE FILTER */
  const safeLeads = leads.filter(
    (l): l is LeadForStatsNonNull => l.lead.updatedAt !== null
  );

  const monthStats: Record<
    string,
    { totalLeads: number; finalizedLeads: number }
  > = {};

  safeLeads.forEach((l) => {
    const date = l.lead.updatedAt;
    const monthKey = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}`;

    if (!monthStats[monthKey]) {
      monthStats[monthKey] = {
        totalLeads: 0,
        finalizedLeads: 0,
      };
    }

    monthStats[monthKey].totalLeads += 1;

    if (l.lead.currentStage === "Finalised") {
      monthStats[monthKey].finalizedLeads += 1;
    }
  });

  return Object.entries(monthStats).map(([month, stats]) => ({
    month,
    totalLeads: stats.totalLeads,
    finalizedLeads: stats.finalizedLeads,
  }));
}


async getLeadsAssignedToPartner(userId: number) {
  return prisma.$queryRawUnsafe(`
    (
      SELECT
        ld.lead_id,
        COALESCE(ld.first_name,'') || ' ' || COALESCE(ld.last_name,'') AS lead_name,
        ld.created_time AS created_at,
        'CREATED' AS source
      FROM leads_detail ld
      WHERE ld.created_by = $1
    )

    UNION

    (
      SELECT
        ld.lead_id,
        COALESCE(ld.first_name,'') || ' ' || COALESCE(ld.last_name,'') AS lead_name,
        le.created_at AS created_at,
        'ASSIGNED' AS source
      FROM lead_employee le
      JOIN employees_detail ed ON ed.employee_id = le.employee_id
      JOIN users u ON u.user_id = ed.user_id
      JOIN leads_detail ld ON ld.lead_id = le.lead_id
      WHERE u.role = 'partner'
        AND u.user_id = $1
    )

    ORDER BY created_at DESC
  `, userId);
}

async getPartnerAssignedLeads(partnerId: number) {
  return prisma.leadsDetail.findMany({
    where: {
      createdBy: partnerId,        // partner created
      isDeleted: false,
      leadEmployee: {
        some: {},                  // admin assigned
      },
    },
    orderBy: { leadId: "desc" },
    select: {
      leadId: true,
      firstName: true,
      lastName: true,
      email: true,
      contactNumber: true,
      currentStage: true,
      status: true,
      createdTime: true,

      leadEmployee: {
        select: {
          leadEmployeeId: true,
          employee: {
            select: {
              employeeId: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      },
    },
  });
}


async getLeadEarningsForPartner(userId: number) {
  const leads = await prisma.leadsDetail.findMany({
    where: { createdBy: userId, isDeleted: false },
    select: {
      leadId: true,
      firstName: true,
      lastName: true,
      createdTime: true,
      budget: true,
      invoices: {
        where: { status: "Paid" }, // only paid invoices
        select: { status: true },
        orderBy: { createdAt: "desc" },
      },
      leadEmployee: {
        select: {
          employee: { select: { commission: true } }
        }
      },
    },
  });

  const results = leads.map(lead => {
    const commission = Number(lead.leadEmployee[0]?.employee?.commission ?? 0);
    const projectValue = Number(lead.budget ?? 0);
    const earning = (projectValue * commission) / 100;

    const status = lead.invoices.length > 0 ? "Paid" : "Unpaid";

    return {
      leadId: lead.leadId,
      leadName: `${lead.firstName ?? ""} ${lead.lastName ?? ""}`.trim(),
      createdDate: lead.createdTime,
      projectValue,
      earning,
      status,
    };
  });

  const totalEarnings = results.reduce((sum, r) => sum + r.earning, 0);

  return { results, totalEarnings };
}

async updateEmployeeOnly(leadId: number, employeeId: number) {
  const assignment = await prisma.leadEmployee.findFirst({
    where: { leadId },
  });

  if (!assignment) {
    throw new Error("No assignment found for this lead");
  }

  return await prisma.leadEmployee.update({
    where: { leadEmployeeId: assignment.leadEmployeeId },
    data: { employeeId },
  });
}
}
export default new LeadsService();