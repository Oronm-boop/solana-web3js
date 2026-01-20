use anchor_lang::prelude::*;

declare_id!("yRLnVeeXcvqfh6Gbp6cVNSRcswuX4Kad4LiDCkEwkBB"); // 注意：构建后可能需要更新这个 ID

#[program]
pub mod anchor_counter {
    use super::*;

    // 初始化计数器
    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let counter = &mut ctx.accounts.counter;
        counter.count = 0; // 初始值为 0
        msg!("计数器已初始化，初始值为 0");
        Ok(())
    }

    // 增加计数
    pub fn increment(ctx: Context<Update>) -> Result<()> {
        let counter = &mut ctx.accounts.counter;
        counter.count = counter.count.checked_add(1).unwrap();
        msg!("计数器增加: {}", counter.count);
        Ok(())
    }

    // 减少计数
    pub fn decrement(ctx: Context<Update>) -> Result<()> {
        let counter = &mut ctx.accounts.counter;
        if counter.count > 0 {
            counter.count = counter.count.checked_sub(1).unwrap();
        }
        msg!("计数器减少: {}", counter.count);
        Ok(())
    }
}

// 账户结构体定义

#[derive(Accounts)]
pub struct Initialize<'info> {
    // 这是一个计数器账户，我们需要初始化它
    #[account(init, seeds = [b"counter", user.key().as_ref()], bump, payer = user, space = 8 + 8)]
    pub counter: Account<'info, Counter>,
    #[account(mut)]
    pub user: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Update<'info> {
    #[account(mut, seeds = [b"counter", user.key().as_ref()], bump)]
    pub counter: Account<'info, Counter>,
    pub user: Signer<'info>,
}

// 数据结构定义
#[account]
pub struct Counter {
    pub count: u64, // 存储计数值
}
